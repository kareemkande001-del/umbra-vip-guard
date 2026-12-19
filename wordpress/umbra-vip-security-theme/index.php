<?php
/**
 * Main Index Template
 *
 * @package UmbraVipSecurity
 */
get_header();
?>
<section class="umbra-section">
  <div class="umbra-container">
    <?php if (have_posts()) : ?>
      <div class="umbra-grid umbra-grid-2">
        <?php while (have_posts()) : the_post(); ?>
          <article class="umbra-card">
            <h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
            <p><?php echo esc_html(get_the_excerpt()); ?></p>
            <a class="umbra-card-link" href="<?php the_permalink(); ?>">Read More &rarr;</a>
          </article>
        <?php endwhile; ?>
      </div>
    <?php else : ?>
      <p>No content published yet.</p>
    <?php endif; ?>
  </div>
</section>
<?php get_footer(); ?>
