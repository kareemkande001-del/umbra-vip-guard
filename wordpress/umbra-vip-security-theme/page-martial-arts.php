<?php
/**
 * Template Name: Martial Arts Programme
 *
 * @package UmbraVipSecurity
 */
get_header();
$disciplines = array(
    array('name' => 'Karate', 'duration' => '12 Weeks', 'cadence' => '3 Sessions / Week', 'focus' => 'Linear structure, blocks, posture, and mental composure', 'fee' => '&#8358;135,000'),
    array('name' => 'Kungfu', 'duration' => '12 Weeks', 'cadence' => '3 Sessions / Week', 'focus' => 'Fluid redirection, close-range trapping, and footwork', 'fee' => '&#8358;135,000'),
    array('name' => 'Taekwondo', 'duration' => '12 Weeks', 'cadence' => '3 Sessions / Week', 'focus' => 'Agility, defensive spacing, kicks, and conditioning', 'fee' => '&#8358;135,000'),
    array('name' => 'Combat Jiu-Jitsu', 'duration' => '8 Weeks', 'cadence' => '3 Sessions / Week', 'focus' => 'Leverage, breakfalls, escapes, and ground control', 'fee' => '&#8358;135,000'),
    array('name' => 'Combined All-4 Mastery Track', 'duration' => '16 Weeks', 'cadence' => '4 Sessions / Week', 'focus' => 'Integrated striking, deflection, agility, and grappling', 'fee' => '&#8358;280,000'),
);
?>
<section class="umbra-hero" style="padding:56px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">Dedicated Specialist Programme</p>
    <h1>Martial Arts Training</h1>
    <p class="umbra-hero-sub">Structured Karate, Kungfu, Taekwondo, and Combat Jiu-Jitsu pathways with proper timelines so technique, conditioning, and safe execution are never rushed.</p>
  </div>
</section>

<section class="umbra-section">
  <div class="umbra-container">
    <div class="umbra-grid umbra-grid-2">
      <?php foreach ($disciplines as $idx => $item) : ?>
        <?php if ($idx < 4) : ?>
          <article class="umbra-card">
            <span class="umbra-card-meta"><?php echo esc_html($item['duration']); ?> &middot; <?php echo esc_html($item['cadence']); ?></span>
            <h3><?php echo esc_html($item['name']); ?></h3>
            <p><?php echo esc_html($item['focus']); ?>.</p>
            <p style="font-family:var(--umbra-font-mono); font-weight:700; color:var(--umbra-navy); margin-top:4px;"><?php echo $item['fee']; ?></p>
          </article>
        <?php endif; ?>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="umbra-section umbra-section-alt">
  <div class="umbra-container">
    <div class="umbra-section-header">
      <p class="umbra-eyebrow umbra-eyebrow-muted">Proper Training Durations</p>
      <h2>Schedule &amp; Tuition Overview</h2>
    </div>
    <div class="umbra-table-wrap">
      <table class="umbra-table">
        <thead>
          <tr>
            <th>Discipline</th>
            <th>Duration</th>
            <th>Weekly Cadence</th>
            <th>Primary Focus</th>
            <th style="text-align:right;">Tuition</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($disciplines as $row) : ?>
            <tr>
              <td style="font-weight:700; color:var(--umbra-navy);"><?php echo esc_html($row['name']); ?></td>
              <td style="font-family:var(--umbra-font-mono); color:var(--umbra-gold-dark);"><?php echo esc_html($row['duration']); ?></td>
              <td><?php echo esc_html($row['cadence']); ?></td>
              <td><?php echo esc_html($row['focus']); ?></td>
              <td style="text-align:right; font-family:var(--umbra-font-mono); font-weight:700;"><?php echo $row['fee']; ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    <div style="margin-top:24px;">
      <a class="umbra-btn umbra-btn-navy" href="<?php echo esc_url(home_url('/contact/')); ?>">Enquire About Enrollment</a>
    </div>
  </div>
</section>
<?php get_footer(); ?>
