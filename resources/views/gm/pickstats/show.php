<?php
/**
 * 2026-12-25 (Claude): აგროვების სტატისტიკა — ერთი თანამშრომელი.
 * ვის გვერდს ვინ ხსნის, კონტროლერი წყვეტს. $mine: საკუთარი გვერდია; $list: აქვს სია, რომელზეც დაბრუნდება.
 * ცვლადები: $D (GmPickStatsPage::showModel), $name, $mine, $list, $p, $d0, $d1, $st, $stockName, $titles, $url (callable), $K.
 */
use App\Services\GmPickStats as PS;
use App\Services\GmPickStatsPage as PG;

$one = fn ($v) => $v === null ? '–' : $v . '%';
?>
<div class="gps">
  <div class="gp-head">
    <div>
      <?php if ($list) { ?><a class="gp-back" href="<?= e($url(['u' => null])) ?>">‹ აგროვების სტატისტიკა</a><?php } ?>
      <h1><?= e($mine ? 'ჩემი აგროვება' : $name) ?></h1>
    </div>
    <span class="gp-sub"><?= e(($stockName !== '' ? $stockName . ', ' : '') . PG::rangeLabel($d0, $d1)) ?></span>
  </div>
  <div class="gp-chips">
    <?php foreach (PG::PERIODS as $k => $lab) { ?><a class="gp-chip<?= $p === (string) $k ? ' on' : '' ?>" href="<?= e($url(['p' => $k])) ?>"><?= e($lab) ?></a><?php } ?>
  </div>

  <?php if (!$D['lines'] && !$D['road']) { ?>
    <div class="gp-panel gp-empty"><?= $mine ? 'ამ პერიოდში აგროვება არ გაქვს.' : 'ამ პერიოდში აგროვება არ აქვს.' ?></div>
  <?php } else { ?>
  <div class="gp-panel gp-hero">
    <div class="gp-ut">
      <div>
        <div class="gp-hl">დღიური გამომუშავება</div>
        <div class="gp-ud"><?= $D['single'] ? e(PG::num($D['lines']) . ' სტრიქონი ამ დღეს') : e($D['days'] . ' დღე იმუშავა ' . $D['out']['expect'] . '-დან · დღეში ' . PG::num($D['perday']) . ' სტრიქონი') ?></div>
      </div>
      <div class="gp-ub big"><?= $D['pct'] === null ? '–' : $D['pct'] . '%' ?><small>ნორმის</small></div>
    </div>
    <?= PG::outBar($D['pct']) ?>
    <?php if ($D['road'] > 0) { ?><div class="gp-ud gp-rd" style="margin-top:8px"><?= e(PG::roadText($D['road'], $D['deliv'], $D['ropen'])) ?></div><?php } ?>
    <div class="gp-ud" style="margin-top:8px"><?= e(PG::outNote($D['out'])) ?></div>
  </div>
  <?php if ($D['weeks']) { ?>
  <h2 style="margin:16px 0 0">კვირები დღეებად</h2>
  <div class="gp-panel">
    <?php $dn = [1 => 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ', 'კვ']; foreach ($D['weeks'] as $w) { ?>
    <div class="gp-wk">
      <div class="gp-wkh"><span><?= e(PG::rangeLabel($w['from'], $w['to'])) ?> · <?= (int) $w['worked'] ?> დღე <?= (int) $w['expect'] ?>-დან · <?= PG::num($w['lines']) ?> სტრიქონი</span><b><?= $w['pct'] === null ? '–' : $w['pct'] . '%' ?></b></div>
      <div class="gp-dg"><?php foreach ($w['cells'] as $i => $c) { ?>
        <?php if ($c === null) { ?><span class="gp-d off"><s><?= $dn[$i] ?></s></span>
        <?php } elseif ($c['on']) { ?><a class="gp-d <?= $c['k'] ?>" href="<?= e($url(['p' => 'day', 'd' => $c['d']])) ?>"><s><?= $dn[$i] ?></s><b><?= $c['pct'] === null ? '·' : $c['pct'] . '%' ?></b><span><?= PG::num($c['lines']) ?><?= $c['road'] > 0 ? ' +გზა' : '' ?></span></a>
        <?php } else { ?><span class="gp-d <?= $c['k'] ?>"><s><?= $dn[$i] ?></s><b><?= $c['k'] === 'zero' ? '0' : '–' ?></b></span><?php } ?>
      <?php } ?></div>
    </div>
    <?php } ?>
  </div>
  <div class="gp-note">დღეზე დაჭერით იხსნება ის დღე დაწვრილებით: საათები, სიჩქარე, დაკარგული დრო. 0: საწყობი მუშაობდა, აგროვება არ ჰქონია.</div>
  <?php } ?>
  <?= PG::tripsHtml($trips, $d0, $d1, $st, $uid, []) ?>
  <?php if ($D['lines']) { ?>
  <div class="gp-panel gp-three">
    <div><span>სიჩქარე</span><b><?= $one($D['speed']) ?></b><em><?= $D['speed'] === null ? 'შედარება ცოტაა' : ($D['speed'] >= 108 ? 'ჩვეულებრივზე<br>სწრაფი' : ($D['speed'] <= 92 ? 'ჩვეულებრივზე<br>ნელი' : 'ჩვეულებრივი<br>ტემპი')) ?></em></div>
    <div><span>უწყვეტობა</span><b><?= $one($D['cont']) ?></b><em><?= $D['cont'] === null ? 'მონაცემი ცოტაა' : 'დრო<br>აგროვებაზე' ?></em></div>
    <div><span>შედეგი</span><b><?= PG::num($D['lines']) ?></b><em>სტრიქონი<br><span style="white-space:nowrap;color:var(--mut)"><?= PG::num($D['qty']) ?> ცალი</span></em></div>
  </div>

  <div class="gp-grid">
  <div>
  <?php if ($D['single']) { ?>
  <div class="gp-panel gp-sec">
    <h2>დღე საათებით</h2>
    <?= PG::strip($D['segs'], $D['axis'][0], $D['axis'][1], 'tall') ?>
    <div class="gp-axis">
      <?php $a0 = $D['axis'][0]; $a1 = $D['axis'][1]; $hrs = max(1, (int) round(($a1 - $a0) / 3600)); $step = $hrs <= 4 ? 1 : ($hrs <= 9 ? 3 : 4);
      for ($h = 0; $h < $hrs; $h += $step) { ?><span style="left:<?= round($h / $hrs * 100, 2) ?>%"><?= date('H:i', $a0 + $h * 3600) ?></span><?php } ?>
      <span style="left:100%"><?= date('H:i', $a1) ?></span>
    </div>
    <div class="gp-two">
      <div><span><span class="gp-sw w"></span>აგროვება</span><b><?= e(PS::dur($D['work'])) ?></b></div>
      <div><span><span class="gp-sw l"></span>გაცდენილი დრო<?= $D['pauses'] ? ', ' . $D['pauses'] . ' პაუზა' : '' ?></span><b><?= e(PS::dur($D['lost'])) ?></b></div>
      <?php if ($D['break'] > 0) { ?><div><span>შესვენება (დღეში 1 საათამდე), არ ითვლება</span><b><?= e(PS::dur($D['break'])) ?></b></div><?php } ?>
      <div><span><span class="gp-sw b"></span>შეკვეთებს შორის, არ ითვლება</span><b><?= e(PS::dur($D['between'])) ?></b></div>
    </div>
    <?php if ($D['pause_list']) { $top = array_slice($D['pause_list'], 0, 3); $rest = array_slice($D['pause_list'], 3); ?>
    <ul class="gp-pl">
      <?php foreach ($top as $q) { ?><li><?= date('H:i', $q[0]) ?>–<?= date('H:i', $q[1]) ?> <span><?= e(PS::dur($q[2])) ?></span></li><?php } ?>
      <?php if ($rest) { ?><li style="color:var(--mut)">კიდევ <?= count($rest) ?> პაუზა <span><?= e(PS::dur(array_sum(array_column($rest, 2)))) ?></span></li><?php } ?>
    </ul>
    <?php } ?>
  </div>
  <?php } else { ?>
  <div class="gp-panel gp-sec">
    <h2>დღეების მიხედვით</h2>
    <table class="gp-tbl">
      <tr><th>დღე</th><th>სტრიქონი</th><th>სიჩქარე</th><th>უწყვეტობა</th><th>გაცდენა</th></tr>
      <?php foreach (array_reverse($D['by_day'], true) as $day => $x) { ?>
      <tr><td><a href="<?= e($url(['p' => 'day', 'd' => $day])) ?>" style="color:var(--fast)"><?= e(PG::dayLabel((int) $day)) ?></a></td><td><?= PG::num($x['lines']) ?></td><td class="x"><?= $one($x['speed']) ?></td><td class="x"><?= $one($x['cont']) ?></td><td><?= e(PS::dur($x['lost'])) ?></td></tr>
      <?php } ?>
    </table>
  </div>
  <?php } ?>

  <?php if ($D['slow']) { ?>
  <div class="gp-panel gp-sec">
    <h2><?= $mine ? 'სად დავკარგე დრო ნივთებზე' : 'სად დაკარგა დრო ნივთებზე' ?></h2>
    <table class="gp-tbl">
      <tr><th>ნივთი</th><th><?= $mine ? 'ჩემი დრო' : 'მისი დრო' ?></th><th style="width:64px">ნორმა</th></tr>
      <?php foreach ($D['slow'] as $s) { ?>
      <tr><td><?= e(mb_substr((string) ($titles[$s['product']] ?? ('№' . $s['product'])), 0, 46)) ?><small><?= (int) $s['qty'] ?> ცალი</small></td><td class="x"><?= PS::clock($s['time']) ?></td><td><?= PS::clock($s['norm']) ?></td></tr>
      <?php } ?>
    </table>
  </div>
  <?php } ?>
  </div>

  <div>
  <?php if ($D['groups'] || $D['bands']) { ?>
  <div class="gp-panel gp-sec">
    <h2><?= $mine ? 'რაზე ვარ ძლიერი' : 'რაზეა ძლიერი' ?></h2>
    <?php if ($D['groups']) { ?>
    <div class="gp-subh" style="margin-top:0">ნივთების ჯგუფით</div>
    <?php foreach ($D['groups'] as $g) { ?><div class="gp-g"><span class="gp-gl"><?= e($g['name']) ?><small><?= (int) $g['cmp'] ?> შედარება</small></span><?= PG::meter($g['speed']) ?><span class="gp-v"><?= (int) $g['speed'] ?>%</span></div><?php } ?>
    <?php } ?>
    <?php if ($D['bands']) { ?>
    <div class="gp-subh"<?= $D['groups'] ? '' : ' style="margin-top:0"' ?>>რაოდენობით</div>
    <?php foreach ($D['bands'] as $g) { ?><div class="gp-g"><span class="gp-gl"><?= e($g['name']) ?><small><?= (int) $g['cmp'] ?> შედარება</small></span><?= PG::meter($g['speed']) ?><span class="gp-v"><?= (int) $g['speed'] ?>%</span></div><?php } ?>
    <?php } ?>
  </div>
  <?php } ?>

  <?php if (count($D['trend']) >= 2) { ?>
  <div class="gp-panel gp-sec">
    <h2>სიჩქარე ბოლო დღეებში</h2>
    <?= PG::trendSvg($D['trend']) ?>
  </div>
  <?php } ?>
  </div>
  </div>

  <div class="gp-note">სიჩქარე დათვლილია <?= PG::num($D['cmp']) ?> შედარებაზე. <?= PG::num($D['nocmp']) ?> სტრიქონი არ ჩაითვალა: ნივთი ამ რაოდენობით სხვებს იშვიათად აუგროვებიათ, ან დრო პაუზას დაემთხვა.</div>
  <?php } ?>
  <?php } ?>
  <div class="gp-note">100% გუნდის ჩვეულებრივი ტემპია იმავე ნივთზე იმავე რაოდენობით. გაცდენილია დრო შეკვეთის შიგნით, როცა ნივთიდან ნივთამდე ჩვეულებრივზე <?= (int) $K ?>-ჯერ მეტი გავიდა. რიცხვები დათვლილია შენახვის დროებიდან და არა გაზომილი.</div>
</div>
