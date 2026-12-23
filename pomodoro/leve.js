// Sombreadores mais leves: a mesma imagem com menos conta por ponto da tela. Precisa ser importado antes de a
// primeira cena ser desenhada, porque troca trechos que o Three.js usa para montar todos os materiais.
// Se uma versão nova do Three mudar esses trechos, a troca não encontra o texto e fica valendo o original.
import * as THREE from 'three';

const P = THREE.ShaderChunk;

// 1. Luz que não chega ao ponto (longe demais, apagada ou do lado de trás da superfície) não faz a conta de brilho
// nem consulta o mapa de sombra: o resultado seria zero de qualquer jeito.
const CONTA = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
P.lights_fragment_begin = P.lights_fragment_begin
  .replaceAll(CONTA, 'if ( directLight.visible && dot( geometryNormal, directLight.direction ) > 0.0 && max( directLight.color.r, max( directLight.color.g, directLight.color.b ) ) > 0.0005 ) { ' + CONTA + ' }')
  .replaceAll('( directLight.visible && receiveShadow )', '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 )');

// 2. Superfície fosca reflete o ambiente tão borrado que o reflexo é quase a luz difusa, que já foi lida:
// só o que tem brilho (vidro, metal, telas) faz a segunda leitura do mapa do ambiente.
const REFLEXO = 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );';
P.lights_fragment_maps = P.lights_fragment_maps.replace('\t\t' + REFLEXO, `
		#if defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV ) && defined( RE_IndirectDiffuse )
			if ( material.roughness > 0.6 ) radiance += iblIrradiance * RECIPROCAL_PI;
			else ${REFLEXO}
		#else
			${REFLEXO}
		#endif`);
