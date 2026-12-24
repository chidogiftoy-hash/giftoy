<?php
/**
 * 2026-12-25 (Claude): აგროვების სტატისტიკა — სია. ადმინისტრატორი ირჩევს საწყობს; თანამშრომელს მხოლოდ თავისი საწყობი აქვს.
 * ცვლადები: $M (GmPickStatsPage::listModel), $p, $d0, $d1, $st, $stockNames, $sort, $url (callable), $K, $all, $me.
 */
use App\Services\GmPickStats as PS;
use App\Services\GmPickStatsPage as PG;

$team = $M['team'];
?>
<div class="gps">
  <div class="gp-head">
    <h1>აგროვების სტატისტიკა</h1>
    <span class="gp-sub"><?= e(PG::rangeLabel($d0, $d1)) ?></span>
  </div>
  <div class="gp-head" style="margin-top:10px">
    <?php if ($all) { ?>
    <select class="gp-sel" onchange="location.href=this.value" aria-label="საწყობი">
      <?php foreach ($stockNames as $id => $nm) { ?>
        <option value="<?= e($url(['st' => $id, 'u' => null])) ?>"<?= $st === $id ? ' selected' : '' ?>><?= e($nm) ?></option>
      <?php } ?>
      <option value="<?= e($url(['st' => 'all', 'u' => null])) ?>"<?= $st === null ? ' selected' : '' ?>>ყველა საწყობი</option>
    </select>
    <?php } else { ?>
    <span class="gp-sel" style="border-color:transparent;background:transparent;padding-left:0"><?= e($stockNames[$st] ?? '') ?></span>
    <?php } ?>
    <div class="gp-chips" style="margin-top:0">
      <?php foreach (PG::PERIODS as $k => $lab) { ?><a class="gp-chip<?= $p === $k ? ' on' : '' ?>" href="<?= e($url(['p' => $k])) ?>"><?= e($lab) ?></a><?php } ?>
    </div>
  </div>

  <div class="gp-panel gp-kpi">
    <div><b><?= PG::num($team['lines']) ?></b><span>სტრიქონი</span></div>
    <div><b><?= PG::num($team['qty']) ?></b><span>ცალი</span></div>
    <div><b><?= PG::num($team['orders']) ?></b><span>შეკვეთა</span></div>
    <div><b><?= PG::num($team['people']) ?></b><span>ადამიანი</span></div>
  </div>

  <div class="gp-panel gp-leg">
    <p><b>სიჩქარე:</b> 100% გუნდის ჩვეულებრივი ტემპია. თანამშრომლის დრო დარდება სხვების დროს იმავე ნივთზე იმავე რაოდენობით.</p>
    <p><b><?= $M['single'] ? 'დღის ზოლი' : 'უწყვეტობა' ?>:</b> <span class="gp-sw w"></span>აგროვება <span class="gp-sw l"></span>გაცდენილი დრო<?php if ($M['single']) { ?> <span class="gp-sw b"></span>შეკვეთებს შორის, არ ითვლება<?php } ?></p>
    <p>გაცდენილია დრო შეკვეთის შიგნით, როცა ნივთიდან ნივთამდე ჩვეულებრივზე <?= (int) $K ?>-ჯერ მეტი გავიდა.<?= $team['cont'] !== null ? ' გუნდის უწყვეტობა ამ პერიოდში: ' . $team['cont'] . '%.' : '' ?></p>
  </div>

  <?php if (!$M['rows']) { ?>
    <div class="gp-panel gp-empty">ამ პერიოდში აგროვება არ ყოფილა.</div>
  <?php } else { ?>
  <div class="gp-sort">დალაგება
    <div class="gp-segc">
      <a class="<?= $sort === 'out' ? 'on' : '' ?>" href="<?= e($url(['sort' => 'out'])) ?>">შედეგი</a>
      <a class="<?= $sort === 'speed' ? 'on' : '' ?>" href="<?= e($url(['sort' => 'speed'])) ?>">სიჩქარე</a>
      <a class="<?= $sort === 'cont' ? 'on' : '' ?>" href="<?= e($url(['sort' => 'cont'])) ?>">უწყვეტობა</a>
    </div>
  </div>
  <div class="gp-panel">
    <?php foreach ($M['rows'] as $r) { ?>
    <div class="gp-row<?= $r['user'] === $me ? ' gp-mine' : '' ?>">
      <div class="gp-who">
        <a class="gp-nm" href="<?= e($url(['u' => $r['user']])) ?>"><?= e($r['name']) ?><?php if ($r['user'] === $me) { ?> <span class="gp-me">შენ</span><?php } ?></a>
        <?php if ($r['tag'] !== '') { ?><div class="gp-tag"><?= e($r['tag']) ?></div><?php } ?>
      </div>
      <div class="gp-out"><b><?= PG::num($r['lines']) ?></b><small>სტრიქონი</small><div><?= PG::num($r['qty']) ?> ცალი, <?= $st === null ? 'საერთოს' : 'საწყობის' ?> <?= (int) $r['share'] ?>%</div></div>
      <?php if ($r['speed'] === null && $r['cont'] === null) { ?>
        <div class="gp-few">პროცენტს არ ვაჩვენებ: მხოლოდ <?= (int) $r['cmp'] ?> შედარებაა.</div>
      <?php } else { ?>
        <div class="gp-m"><span class="gp-l">სიჩქარე</span><?= PG::meter($r['speed']) ?><span class="gp-v"><?= $r['speed'] === null ? '–' : $r['speed'] . '%' ?></span></div>
        <div class="gp-c">
          <div class="gp-m"><span class="gp-l">უწყვეტობა</span><?= $M['single'] ? PG::strip($r['segs'], $M['axis'][0], $M['axis'][1]) : PG::share($r['work'], $r['lost']) ?><span class="gp-v"><?= $r['cont'] === null ? '–' : $r['cont'] . '%' ?></span></div>
          <div class="gp-under"><span></span><span><span><?= $M['single'] ? e(date('H:i', $r['first']) . '–' . date('H:i', $r['last'])) : e($r['days'] . ' დღე') ?></span><span>გაცდენა <b><?= e(PS::dur($r['lost'])) ?></b></span></span></div>
        </div>
      <?php } ?>
    </div>
    <?php } ?>
  </div>
  <?php } ?>
  <div class="gp-note">რიცხვები დათვლილია შენახვის დროებიდან და არა გაზომილი. ნივთი, რომელიც იმავე რაოდენობით სხვებს იშვიათად აუგროვებიათ, სიჩქარეში არ ითვლება.</div>
</div>
