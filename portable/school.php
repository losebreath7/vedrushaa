<?php
declare(strict_types=1);
ini_set('display_errors','0');
umask(0077);
header('Cache-Control: no-store, private');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function reply(int $status,array $body): never {
    http_response_code($status);
    echo json_encode($body,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
    exit;
}
function fail(int $code,string $message): never {reply($code,['error'=>$message]);}
function readFileStrict(string $name): string {
    $s=file_get_contents($name);
    if($s===false) throw new RuntimeException();
    return $s;
}
function atomic(string $name,string $bytes): void {
    $tmp=$name.'.'.bin2hex(random_bytes(10)).'.tmp';
    try{
        if(file_put_contents($tmp,$bytes)!==strlen($bytes)||!rename($tmp,$name))throw new RuntimeException();
    } finally {if(is_file($tmp))unlink($tmp);}
}
function requestBody(int $limit): array {
    $s=file_get_contents('php://input',false,null,0,$limit+1);
    if($s===false || strlen($s)>$limit || (int)($_SERVER['CONTENT_LENGTH']??0)>$limit) fail(413,'Файл слишком большой.');
    $body=json_decode($s,true,32,JSON_THROW_ON_ERROR);
    check(is_array($body));
    return $body;
}
try {
    $root=realpath($_SERVER['DOCUMENT_ROOT']);
    $store=realpath(dirname(__DIR__).'/vedrushaa-private');
    if(!$root||!$store||str_starts_with($store.'/',$root.'/'))fail(503,'Проверьте расположение закрытой папки.');
    require $store.'/validate.php';
    $file=$store.'/content.json';
    $action=$_GET['action']??'public';
    $method=$_SERVER['REQUEST_METHOD'];
    if($action==='public' && $method==='GET'){
        $data=json_decode(readFileStrict($file),true,32,JSON_THROW_ON_ERROR);
        $public=['pricing'=>$data['pricing']];
        foreach(['teachers','reviews'] as $k)$public[$k]=array_values(array_filter($data[$k],fn($v)=>$v['visible']===true));
        reply(200,$public);
    }
    $https=!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off';
    if(!$https && !(PHP_SAPI==='cli-server' && in_array($_SERVER['REMOTE_ADDR'],['127.0.0.1','::1'],true)))
        fail(403,'Для админки нужен HTTPS.');
    if(($_SERVER['HTTP_X_VEDRUSHAA_ADMIN']??'')!=='1' ||
       !str_starts_with($_SERVER['CONTENT_TYPE']??'','application/json') ||
       ($_SERVER['HTTP_SEC_FETCH_SITE']??'same-origin')!=='same-origin')fail(403,'Доступ запрещён.');
    $lock=fopen($store.'/write.lock','c');
    if(!$lock || !flock($lock,LOCK_EX))throw new RuntimeException();
    $auth=$store.'/password.hash';
    $setup=$store.'/activation.txt';
    if($action==='status' && $method==='GET')reply(200,['setup'=>!is_file($auth)]);
    session_name('vedrushaa');
    session_save_path($store);
    session_start(['use_strict_mode'=>1,'use_only_cookies'=>1,'cookie_secure'=>$https,'cookie_httponly'=>true,'cookie_samesite'=>'Strict','gc_maxlifetime'=>3600]);
    if(session_status()!==PHP_SESSION_ACTIVE)throw new RuntimeException();
    if($action==='login' && $method==='POST'){
        $input=requestBody(2048);
        $pass=$input['password']??'';
        $code=$input['activation']??'';
        check(is_string($pass)&&is_string($code));
        $ratefile=$store.'/attempts.json';
        $attempts=is_file($ratefile)?json_decode(readFileStrict($ratefile),true):[];
        $attempts=array_values(array_filter($attempts,fn($x)=>$x[0]>time()-60));
        $ip=$_SERVER['REMOTE_ADDR'];
        if(count($attempts)>=80||count(array_filter($attempts,fn($x)=>$x[1]===$ip))>=8)fail(429,'Попробуйте через минуту.');
        $first=!is_file($auth);
        if($first){
            $secret=is_file($setup)?trim(readFileStrict($setup)):'';
            $ok=strlen($secret)>=32 && hash_equals($secret,$code);
        }else $ok=password_verify($pass,readFileStrict($auth));
        if(!$ok){
            $attempts[]=[time(),$ip];
            atomic($ratefile,json_encode($attempts));
            fail(401,'Неверный пароль или код активации.');
        }
        if($first){
            if(!preg_match('/^.{16,}$/usD',$pass)||strlen($pass)>72||$pass===$secret)fail(400,'Выберите отдельный пароль от 16 символов до 72 байт.');
            atomic($auth,password_hash($pass,PASSWORD_DEFAULT));
            unlink($setup);
        }
        if(!session_regenerate_id(true))throw new RuntimeException();
        $_SESSION=['until'=>time()+3600,'auth'=>hash_file('sha256',$auth)];
        reply(200,['ok'=>true]);
    }
    if(($_SESSION['until']??0)<=time()||!is_file($auth)||!hash_equals($_SESSION['auth']??'',hash_file('sha256',$auth)))fail(401,'Сессия истекла. Войдите снова.');
    if($action==='logout' && $method==='POST'){
        $_SESSION=[];session_destroy();reply(200,['ok'=>true]);
    }
    if($action!=='content')fail(404,'Не найдено');
    $old=readFileStrict($file);
    $version=hash('sha256',$old);
    if($method==='GET')reply(200,['version'=>$version]+json_decode($old,true,32,JSON_THROW_ON_ERROR));
    if($method!=='POST')fail(405,'Неверный запрос.');
    $input=requestBody(4300000);
    if(($input['version']??null)!==$version)fail(409,'Данные уже изменены. Обновите страницу перед сохранением.');
    $new=json_encode(cleanContent($input),JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
    if(strlen($new)>4299800)fail(413,'Уменьшите изображения.');
    atomic($store.'/previous.json',$old);
    atomic($file,$new);
    reply(200,['ok'=>true,'version'=>hash('sha256',$new)]);
} catch(InvalidArgumentException|JsonException $e){
    fail(400,'Проверьте формат данных, цены и изображения.');
} catch(Throwable $e){
    fail(503,'Не удалось открыть хранилище. Проверьте конфигурацию сервера.');
}
