<?php
/**
 * Template Name: Training Academy Portal
 *
 * @package UmbraVipSecurity
 */
get_header();
?>
<section class="umbra-hero" style="padding:52px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">UMBRA VIP Training Academy</p>
    <h1>Student &amp; Admin Portal</h1>
    <p class="umbra-hero-sub">Register with passport upload, submit course payment proof, and unlock your enrolled course modules, downloadable study manuals, assignments, exams, Student ID Card, and certificate.</p>
  </div>
</section>

<section class="umbra-section umbra-section-alt">
  <div class="umbra-container">
    <?php if (shortcode_exists('umbra_academy_portal')) : ?>
      <?php echo do_shortcode('[umbra_academy_portal]'); ?>
    <?php else : ?>
      <div class="umbra-notice">
        Activate the <strong>UMBRA Training Academy &amp; Security Store</strong> plugin in WordPress Admin &rarr; Plugins to enable student registration, passport uploads, payment verification, and downloadable course-only study materials.
      </div>
    <?php endif; ?>
  </div>
</section>
<?php get_footer(); ?>
