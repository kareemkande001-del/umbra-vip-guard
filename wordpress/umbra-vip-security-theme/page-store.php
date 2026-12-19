<?php
/**
 * Template Name: Security Store
 *
 * @package UmbraVipSecurity
 */
get_header();
?>
<section class="umbra-hero" style="padding:52px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">Clients &middot; Staff &middot; General Public</p>
    <h1>UMBRA Security Store</h1>
    <p class="umbra-hero-sub">Vetted patrol gadgets, surveillance kits, screening equipment, and trauma response gear ready for Abuja pickup or courier delivery.</p>
  </div>
</section>

<section class="umbra-section umbra-section-alt">
  <div class="umbra-container">
    <?php if (shortcode_exists('umbra_security_store')) : ?>
      <?php echo do_shortcode('[umbra_security_store]'); ?>
    <?php else : ?>
      <div class="umbra-notice">
        Activate the <strong>UMBRA Training Academy &amp; Security Store</strong> plugin in WordPress Admin &rarr; Plugins to enable the interactive equipment catalog and order basket.
      </div>
    <?php endif; ?>
  </div>
</section>
<?php get_footer(); ?>
