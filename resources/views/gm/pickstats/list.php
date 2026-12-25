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
      <?php foreach (PG::PERIODS as $k => $lab) { ?><a class="gp-chip<?= $p === (string) $k ? ' on' : '' ?>" href="<?= e($url(['p' => $k])) ?>"><?= e($lab) ?></a><?php } ?>
    </div>
  </div>

  <div class="gp-panel gp-kpi">
    <div><b><?= PG::num($team['lines']) ?></b><span>სტრიქონი</span></div>
    <div><b><?= PG::num($team['qty']) ?></b><span>ცალი</span></div>
    <div><b><?= PG::num($team['orders']) ?></b><span>შეკვეთა</span></div>
    <div><b><?= PG::num($team['people']) ?></b><span>ადამიანი</span></div>
  </div>

  <div class="gp-panel gp-leg">
    <p><b><?= e(PG::outNote($M['out'])) ?></b></p>
    <p><b>სიჩქარე:</b> თანამშრომლის დრო დარდება სხვების დროს იმავე ნივთზე იმავე რაოდენობით. <b>დაკარგული დრო:</b> შეკვეთის შიგნით ნივთიდან ნივთამდე ჩვეულებრივზე <?= (int) $K ?>-ჯერ მეტი რომ გავიდა. სამუშაო დღე 9 საათია 1-საათიანი შესვენებით, ამიტომ დღეში პირველი 1 საათი პაუზა შესვენებაა და დაკარგულში არ ითვლება.</p>
  </div>

  <?php if (!$M['rows']) { ?>
    <div class="gp-panel gp-empty">ამ პერიოდში აგროვება არ ყოფილა.</div>
  <?php } else { ?>
  <div class="gp-panel">
    <?php foreach ($M['rows'] as $r) { ?>
    <div class="gp-u<?= $r['user'] === $me ? ' gp-mine' : '' ?>">
      <div class="gp-ut">
        <div>
          <a class="gp-nm" href="<?= e($url(['u' => $r['user']])) ?>"><?= e($r['name']) ?><?php if ($r['user'] === $me) { ?> <span class="gp-me">შენ</span><?php } ?></a>
          <div class="gp-ud"><?= $M['single'] ? ($r['first'] === null ? '' : e(date('H:i', $r['first']) . '–' . date('H:i', $r['last']))) : e($r['days'] . ' დღე იმუშავა ' . $M['out']['expect'] . '-დან · დღეში ' . PG::num($r['perday']) . ' სტრიქონი') ?></div>
        <?php if ($r['road'] > 0) { ?><div class="gp-ud gp-rd"><?= e(PG::roadText($r['road'], $r['deliv'], $r['ropen'])) ?></div><?php } ?>
        </div>
        <div class="gp-ub"><?= $r['pct'] === null ? '–' : $r['pct'] . '%' ?><small>ნორმის<?= $M['single'] && $M['out']['open'] ? ' · დღე გრძელდება' : '' ?></small></div>
      </div>
      <?= PG::outBar($r['pct']) ?>
      <div class="gp-uw">
        <div><b><?= PG::num($r['lines']) ?></b>სტრიქონი · <?= PG::num($r['qty']) ?> ცალი</div>
        <div class="<?= $r['speed'] !== null && $r['speed'] < 90 ? 'bad' : '' ?>"><b><?= $r['speed'] === null ? '–' : $r['speed'] . '%' ?></b>სიჩქარე</div>
        <div class="<?= $r['lostp'] !== null && $M['team']['cont'] !== null && $r['lostp'] > 100 - $M['team']['cont'] + 6 ? 'bad' : '' ?>"><b><?= e(PS::dur($r['lost'])) ?></b>დაკარგული დრო<?= $r['lostp'] !== null ? ' · ' . $r['lostp'] . '%' : '' ?></div>
      </div>
      <?php if ($M['single'] && !empty($r['segs'])) { ?><div class="gp-us"><?= PG::strip($r['segs'], $M['axis'][0], $M['axis'][1]) ?></div><?php } ?>
    </div>
    <?php } ?>
  </div>

  <?php if ($M['single']) { ?><div class="gp-note"><span class="gp-sw w"></span>აგროვება <span class="gp-sw l"></span>პაუზა შეკვეთის შიგნით <span class="gp-sw b"></span>შეკვეთებს შორის, არ ითვლება</div><?php } ?>
  <?php if (!$M['single']) { $days = []; foreach ($M['out']['days'] as $d) { if (($M['out']['team'][$d] ?? 0) > 0) { $days[] = $d; } } $days = array_reverse($days); ?>
  <h2 style="margin:18px 0 0">დღეებად: ვის რა აქვს</h2>
  <div class="gp-panel gp-mx"><table>
    <tr><th></th><?php foreach ($days as $d) { ?><th><?= (int) substr((string) $d, 6, 2) ?>.<?= substr((string) $d, 4, 2) ?></th><?php } ?></tr>
    <?php foreach ($M['rows'] as $r) { ?>
    <tr><td class="n"><?= e($r['name']) ?></td><?php foreach (array_reverse($r['cells']) as $c) { ?>
      <td><?php if ($c['on']) { ?><a class="gp-d <?= $c['k'] ?>" href="<?= e($url(['u' => $r['user'], 'p' => 'day', 'd' => $c['d']])) ?>"><b><?= $c['pct'] === null ? '·' : $c['pct'] . '%' ?></b><span><?= PG::num($c['lines']) ?><?= $c['road'] > 0 ? ' +გზა' : '' ?></span></a><?php } else { ?><span class="gp-d zero"><b>0</b></span><?php } ?></td>
    <?php } ?></tr>
    <?php } ?>
  </table></div>
  <div class="gp-note">უჯრაში: ნორმის პროცენტი და სტრიქონები იმ დღეს. იისფერი ნორმაზე მეტია, ნარინჯისფერი ნაკლები, 0 ნიშნავს, რომ საწყობი მუშაობდა და მას არ აუგროვებია. უჯრაზე დაჭერით იხსნება ის დღე დაწვრილებით.</div>
  <?php } ?>
  <?= PG::tripsHtml($trips, $d0, $d1, $st, null, $tripNames) ?>
  <?php } ?>
  <div class="gp-note">რიცხვები დათვლილია შენახვის დროებიდან და არა გაზომილი. ნივთი, რომელიც იმავე რაოდენობით სხვებს იშვიათად აუგროვებიათ, სიჩქარეში არ ითვლება.</div>
</div>
