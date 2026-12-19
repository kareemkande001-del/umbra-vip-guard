<?php
/**
 * Default Page Template
 *
 * @package UmbraVipSecurity
 */
get_header();
while (have_posts()) : the_post();
?>
<section class="umbra-hero" style="padding:48px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">UMBRA VIP SECURITY SERVICES LIMITED</p>
    <h1 style="font-size:clamp(1.75rem,3vw,2.5rem);"><?php the_title(); ?></h1>
  </div>
</section>
<section class="umbra-section">
  <div class="umbra-container">
    <?php the_content(); ?>
  </div>
</section>
<?php endwhile; get_footer(); ?>
