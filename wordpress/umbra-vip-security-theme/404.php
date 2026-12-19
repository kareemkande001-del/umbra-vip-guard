<?php
/**
 * 404 Template
 *
 * @package UmbraVipSecurity
 */
get_header();
?>
<section class="umbra-section" style="text-align:center; padding:96px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow umbra-eyebrow-muted">Error 404</p>
    <h1 style="font-size:2.25rem; color:var(--umbra-navy); margin-top:8px;">Page Not Found</h1>
    <p style="color:var(--umbra-muted); margin-top:12px;">The page you requested could not be located.</p>
    <div style="margin-top:24px;">
      <a class="umbra-btn umbra-btn-navy" href="<?php echo esc_url(home_url('/')); ?>">Return Home</a>
    </div>
  </div>
</section>
<?php get_footer(); ?>
