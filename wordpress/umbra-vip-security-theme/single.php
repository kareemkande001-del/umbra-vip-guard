<?php
/**
 * Single Post Template
 *
 * @package UmbraVipSecurity
 */
get_header();
while (have_posts()) : the_post();
?>
<section class="umbra-section">
  <div class="umbra-container" style="max-width:860px;">
    <p class="umbra-eyebrow umbra-eyebrow-muted"><?php echo esc_html(get_the_date()); ?></p>
    <h1 style="font-size:clamp(1.75rem,3vw,2.5rem); color:var(--umbra-navy); margin:8px 0 24px;"><?php the_title(); ?></h1>
    <div><?php the_content(); ?></div>
  </div>
</section>
<?php endwhile; get_footer(); ?>
