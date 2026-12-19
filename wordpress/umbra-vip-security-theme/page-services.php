<?php
/**
 * Template Name: Services Overview
 *
 * @package UmbraVipSecurity
 */
get_header();
$departments = umbra_get_departments();
?>
<section class="umbra-hero" style="padding:56px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">Ten Integrated Divisions</p>
    <h1>Our Security Services</h1>
    <p class="umbra-hero-sub">Select an operational sector below to explore our specialist departments across Abuja and nationwide Nigeria.</p>
  </div>
</section>

<section class="umbra-section umbra-section-alt">
  <div class="umbra-container">
    <div class="umbra-tabs" role="tablist" aria-label="Filter by operational sector">
      <button type="button" class="umbra-tab is-active" data-umbra-filter="all">All Departments</button>
      <button type="button" class="umbra-tab" data-umbra-filter="corporate">Corporate &amp; Events</button>
      <button type="button" class="umbra-tab" data-umbra-filter="vip">VIP &amp; Diplomatic</button>
      <button type="button" class="umbra-tab" data-umbra-filter="worship">Places of Worship</button>
      <button type="button" class="umbra-tab" data-umbra-filter="institutions">Institutions</button>
      <button type="button" class="umbra-tab" data-umbra-filter="digital">Digital &amp; Intelligence</button>
    </div>

    <div class="umbra-grid umbra-grid-2">
      <?php foreach ($departments as $idx => $dept) : ?>
        <article class="umbra-card" id="<?php echo esc_attr($dept['slug']); ?>" data-umbra-sector="<?php echo esc_attr($dept['sector']); ?>">
          <span class="umbra-card-meta">Department <?php echo esc_html(str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT)); ?></span>
          <h3><?php echo esc_html($dept['name']); ?></h3>
          <p><?php echo esc_html($dept['summary']); ?></p>
          <a class="umbra-card-link" href="<?php echo esc_url(home_url('/request-assessment/')); ?>">
            Request a Consultation &rarr;
          </a>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>
<?php get_footer(); ?>
