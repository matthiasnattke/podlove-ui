/* Couch-Blöcke im Editor – ohne Build-Schritt, mit den WordPress-Globals.
   Alle Blöcke sind dynamisch: Der Server rendert sie, der Editor zeigt dieselbe Ausgabe als Vorschau.
   Blöcke mit Angaben (Projekt-Kopf, E-Mail-Knopf …) bekommen Felder in der Seitenleiste.
   Die Liste kommt aus functions.php (window.couchblogBlocks). */
( function ( wp, list ) {
	'use strict';
	var el = wp.element.createElement;
	var be = wp.blockEditor;
	var c = wp.components;
	var SSR = wp.serverSideRender;

	function placeholder( b ) {
		return function () {
			return el( c.Placeholder, { icon: b.icon, label: b.title, instructions: b.empty || b.description } );
		};
	}

	function fields( b, props ) {
		if ( ! b.fields.length ) {
			return null;
		}
		return el(
			be.InspectorControls,
			null,
			el(
				c.PanelBody,
				{ title: 'Angaben', initialOpen: true },
				b.fields.map( function ( f ) {
					var Control = f.options ? c.SelectControl : ( f.area ? c.TextareaControl : c.TextControl );
					return el( Control, {
						key: f.key,
						label: f.label,
						help: f.help || undefined,
						options: f.options || undefined,
						value: props.attributes[ f.key ] || '',
						onChange: function ( v ) {
							var next = {};
							next[ f.key ] = v;
							props.setAttributes( next );
						},
						__nextHasNoMarginBottom: true
					} );
				} )
			)
		);
	}

	( list || [] ).forEach( function ( b ) {
		wp.blocks.registerBlockType( b.name, {
			apiVersion: 3,
			title: b.title,
			description: b.description,
			category: 'theme',
			icon: b.icon,
			keywords: b.keywords || [],
			attributes: b.attributes || {},
			supports: { html: false, reusable: false, customClassName: false },
			edit: function ( props ) {
				var blockProps = be.useBlockProps( { className: 'cb-block-preview' + ( b.inner ? ' cb-block-container' : '' ) } );
				return el(
					wp.element.Fragment,
					null,
					fields( b, props ),
					el(
						'div',
						blockProps,
						el( SSR, {
							block: b.name,
							attributes: props.attributes,
							urlQueryArgs: b.inner ? { cb_inner: 1 } : undefined,
							EmptyResponsePlaceholder: placeholder( b ),
							ErrorResponsePlaceholder: placeholder( b )
						} ),
						// Container (Kopf einer Folge): die inneren Blöcke, zum Beispiel der Player.
						b.inner ? el( 'div', { className: 'cb-block-inner' }, el( be.InnerBlocks, { allowedBlocks: b.inner.allowed, template: b.inner.template } ) ) : null
					)
				);
			},
			save: function () {
				return b.inner ? el( be.InnerBlocks.Content ) : null;
			}
		} );
	} );
} )( window.wp, window.couchblogBlocks );
