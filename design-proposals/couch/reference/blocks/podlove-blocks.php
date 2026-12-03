<?php
/**
 * Referenz: die Podlove-Blöcke des Themes CouchBlog2027 (Auszug aus functions.php, 28.11.2026).
 *
 * Alle Couch-Blöcke sind dynamisch und werden aus einer Liste registriert (couchblog_blocks()):
 *
 *   couchblog/podcast-player   Podlove Web Player für eine Folge (Auswahl im Editor; leer = Folge der Seite oder neueste)
 *   couchblog/podcast-head     Kopf einer Folgenseite als Container; der Player steckt als innerer Block darin
 *   couchblog/podlove-template Podlove-Vorlage ([podlove-template id="…"]) mit Auswahlliste der Vorlagen
 *   couchblog/subscribe        Abonnieren-Knopf
 *
 * Der Editor (blocks/editor.js) zeigt die Server-Ausgabe per ServerSideRender, Felder in der Seitenleiste
 * (Textfeld, Textbereich oder Auswahlliste) und bei Containern InnerBlocks.
 * Im Editor läuft das Player-Skript nicht, daher zeigt der Player-Block dort Cover und Titel.
 */
/* Folge für den Player-Block: die gewählte, sonst die Folge dieser Seite, sonst die neueste. */
function couchblog_episode_for_block( $id = 0 ) {
	$post = $id ? get_post( $id ) : null;
	if ( $post && 'podcast' === $post->post_type && 'publish' === $post->post_status ) {
		return $post;
	}
	$current = get_post();
	if ( $current && 'podcast' === $current->post_type ) {
		return $current;
	}
	$latest = get_posts(
		array(
			'post_type'      => 'podcast',
			'posts_per_page' => 1,
			'post_status'    => 'publish',
		)
	);
	return $latest ? $latest[0] : null;
}

/* Auswahl im Editor: alle Folgen. */
function couchblog_episode_options() {
	$out = array(
		array(
			'value' => '',
			'label' => 'Automatisch (diese Folge oder die neueste)',
		),
	);
	foreach ( get_posts( array( 'post_type' => 'podcast', 'posts_per_page' => -1, 'post_status' => 'publish' ) ) as $p ) {
		$out[] = array(
			'value' => (string) $p->ID,
			'label' => html_entity_decode( get_the_title( $p ), ENT_QUOTES, 'UTF-8' ),
		);
	}
	return $out;
}

/* Auswahl im Editor: die Vorlagen aus Podlove. */
function couchblog_podlove_template_options() {
	$out = array(
		array(
			'value' => '',
			'label' => '– Vorlage wählen –',
		),
	);
	if ( class_exists( '\\Podlove\\Model\\Template' ) ) {
		foreach ( \Podlove\Model\Template::all() as $t ) {
			$out[] = array(
				'value' => (string) $t->title,
				'label' => (string) $t->title,
			);
		}
	}
	return $out;
}



/* Aus couchblog_render_couch_block(): die Podlove-Blöcke. $atts = Block-Attribute, $content = innere Blöcke. */
switch ( $slug ) {
		case 'subscribe':
			return couchblog_subscribe_button();
		case 'podcast-player':
			$post = couchblog_episode_for_block( isset( $atts['episode'] ) ? (int) $atts['episode'] : 0 );
			if ( $post && defined( 'REST_REQUEST' ) && REST_REQUEST && false !== strpos( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), 'block-renderer' ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
				// Vorschau im Editor (dort läuft das Player-Skript nicht): Cover und Titel der Folge.
				$cover = '';
				if ( class_exists( '\\Podlove\\Model\\Episode' ) ) {
					$episode = \Podlove\Model\Episode::find_one_by_post_id( $post->ID );
					$art     = $episode ? $episode->cover_art_with_fallback() : null;
					$cover   = $art ? (string) $art->setWidth( 240 )->url() : '';
				}
				return '<div class="cb-pod-player cb-pod-player--preview">' . ( $cover ? '<img src="' . esc_url( $cover ) . '" alt="" width="120" height="120">' : '' )
					. '<div><p class="cb-kicker">Podcast-Player</p><strong>' . esc_html( get_the_title( $post ) ) . '</strong><span class="cb-pod-player-play" aria-hidden="true">▶</span></div></div>';
			}
			$html = $post ? couchblog_podcast_player( $post ) : '';
			return $html ? '<div class="cb-pod-player">' . $html . '</div>' : '';
		case 'podcast-head':
			// Mit inneren Blöcken (Player-Block) stehen diese im Kopf; ohne (ältere Vorlagen) rendert der Kopf den Player selbst.
			$post = get_post();
			if ( ! $post ) {
				return '';
			}
			// Vorschau im Editor: der Kopf ohne Player, der Player-Block steht darunter als innerer Block.
			if ( defined( 'REST_REQUEST' ) && REST_REQUEST && ! empty( $_GET['cb_inner'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				return couchblog_podcast_band( $post, true, array(), '' );
			}
			return '' !== trim( (string) $content ) ? couchblog_podcast_band( $post, true, array(), (string) $content ) : couchblog_podcast_band( $post, true );
}
