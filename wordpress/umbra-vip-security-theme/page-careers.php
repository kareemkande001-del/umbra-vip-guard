<?php
/**
 * Template Name: Careers
 *
 * @package UmbraVipSecurity
 */
get_header();
?>
<section class="umbra-hero" style="padding:52px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">Training &amp; Growth</p>
    <h1>Careers at UMBRA VIP</h1>
    <p class="umbra-hero-sub">Build a disciplined, long-term career in professional guarding, close protection, electronic monitoring, protocol, and risk management.</p>
  </div>
</section>
<section class="umbra-section">
  <div class="umbra-container">
    <div class="umbra-grid umbra-grid-2">
      <div class="umbra-card">
        <span class="umbra-card-meta">Pathway 01</span>
        <h3>Academy Certification</h3>
        <p>Start with structured training through our Training Academy across 11 practical courses ranging from 3 days to 6 weeks.</p>
        <a class="umbra-card-link" href="<?php echo esc_url(home_url('/training-academy/')); ?>">Open Training Academy &rarr;</a>
      </div>
      <div class="umbra-card">
        <span class="umbra-card-meta">Pathway 02</span>
        <h3>Direct Recruitment Screening</h3>
        <p>Experienced security officers, bouncers, drivers, and control-room operators can apply directly through our Recruitment desk.</p>
        <a class="umbra-card-link" href="<?php echo esc_url(home_url('/recruitment/')); ?>">Go to Recruitment &rarr;</a>
      </div>
    </div>
  </div>
</section>
<?php get_footer(); ?>
