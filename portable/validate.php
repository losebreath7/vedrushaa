<?php
declare(strict_types=1);

function check(bool $ok): void {
    if (!$ok) throw new InvalidArgumentException();
}
function number($value, int $max, int $min=1): int {
    check(is_int($value) && $value >= $min && $value <= $max);
    return $value;
}
function label($value, int $max, bool $required=false): string {
    check(is_string($value));
    $value=trim($value);
    check((!$required || $value !== '') && preg_match('/^.{0,'.$max.'}$/usD',$value)===1);
    return $value;
}
function fields($input, array $spec): array {
    check(is_array($input));
    $out=[];
    foreach ($spec as $k=>$limit) {
        $v=$input[$k]??null;
        $out[$k]=$limit>0 ? number($v,$limit) : label($v,-$limit,$k!=='extra');
    }
    if(isset($out['currency'])) check(in_array($out['currency'],['₽','$','€'],true));
    return $out;
}
function pricing($p): array {
    check(is_array($p));
    $cost=['price'=>9999999,'currency'=>-1];
    $base=['minutes'=>999,'format'=>-20];
    $out=[];
    foreach(['trial','kate'] as $k) $out[$k]=fields($p[$k]??null,$base+$cost);
    $out['team']=fields($p['team']??null,$base+['frequency'=>-24]);
    $out['groups']=fields($p['groups']??null,['count'=>999,'period'=>-20,'format'=>-20,'zone'=>-25]);
    foreach(['courses'=>3,'packages'=>4] as $k=>$size){
        check(is_array($p[$k]??null) && array_is_list($p[$k]) && count($p[$k])===$size);
        foreach($p[$k] as $item) $out[$k][]=fields($item,$k==='courses'?
            $cost+['name'=>-32,'desc'=>-64,'schedule'=>-32,'limit'=>999,'extra'=>-26]:
            ['count'=>999,'total'=>99999999]);
    }
    return $out;
}
function cleanContent(array $d): array {
    foreach(['teachers'=>8,'reviews'=>50] as $key=>$max)
        check(is_array($d[$key]??null) && array_is_list($d[$key]) && count($d[$key])<=$max);
    $teachers=$reviews=$ids=$skins=$reviewIds=[];
    foreach($d['teachers'] as $t){
        check(is_array($t) && is_bool($t['visible']??null));
        $id=number($t['id']??null,7,0);
        $skin=number($t['skin']??null,15,0);
        check(!isset($ids[$id]) && !isset($skins[$skin]));
        $ids[$id]=$skins[$skin]=true;
        $item=['id'=>$id,'skin'=>$skin,'visible'=>$t['visible'],'name'=>label($t['name']??null,40,true),
            'lessonPrice'=>isset($t['lessonPrice'])?number($t['lessonPrice'],9999999):null];
        foreach(['level','education','experience','specialization','students','style','about','results'] as $k)
            $item[$k]=label($t[$k]??'',in_array($k,['style','about','results'])?300:180);
        $teachers[]=$item;
    }
    check(in_array(true,array_column($teachers,'visible'),true));
    foreach($d['reviews'] as $r){
        check(is_array($r) && is_bool($r['visible']??null));
        $id=label($r['id']??null,64,true);
        check(!isset($reviewIds[$id]));
        $reviewIds[$id]=true;
        $text=label($r['text']??'',2000);
        $image=$r['image']??'';
        check(is_string($image) && strlen($image)<=1400000 && ($text!=='' || $image!==''));
        if($image!==''){
            check(preg_match('~^data:image/(png|jpeg|webp);base64,~',$image,$match)===1);
            $bytes=base64_decode(substr($image,strlen($match[0])),true);
            $info=$bytes===false?false:@getimagesizefromstring($bytes);
            check($info && $info['mime']==='image/'.$match[1] && $info[0]*$info[1]<=40000000);
        }
        $mark=$r['mark']??null;
        if($mark!==null){
            check(is_array($mark) && array_is_list($mark) && count($mark)===5 && is_bool($mark[4]));
            for($i=0;$i<4;$i++)check((is_int($mark[$i])||is_float($mark[$i])) && is_finite($mark[$i]));
        }
        $reviews[]=['id'=>$id,'text'=>$text,'image'=>$image,'author'=>label($r['author']??'',60),'mark'=>$mark,'visible'=>$r['visible']];
    }
    return ['teachers'=>$teachers,'reviews'=>$reviews,'pricing'=>pricing($d['pricing']??null)];
}
