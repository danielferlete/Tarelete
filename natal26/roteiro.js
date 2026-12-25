/* Roteiro: cada linha é uma foto, na ordem da noite.
   foto | câmera (x y → alvo x y [altura alturaAlvo]) [*=todos olham para a câmera] | marcações | legenda
   Marcação: id x y direção base gesto rosto +objeto #assento !acessório ^colo >olhar
   Direção em graus: 0 = jardim, 90 = pia da varanda, 180 = rua, 270 = quartos; c = câmera; @id = pessoa. */
const CENAS = [
{ t: 'A cozinha já trabalha', h: '21h04', onde: 'Cozinha', obj: 'pArvore pJantar', b: `
566|4.75 5.98 7.3 5.98 1.6 1.15|ca 6.82 5.95 270 em mexer n +panela;vd 6.95 5.02 320 em bebe n !masc;bA ^vd n;gc 1.7 5.35 180 em '' s !hat;sf 5.9 17.05 200 em '' n;pa 6.15 16.75 200 sen pousa s #coke;po 5.0 16.6 150 sen '' s #coke;am 2.9 13.4 200 sen pousa s #plast;tl 2.1 13.0 120 sen '' n #plast +termico;ol 1.75 10.6 90 sen pousa s #plast;rr 1.75 11.0 80 sen '' s #plast +lata;ba 2.65 8.42 0 sen cel n #vime +celular;mn 1.6 4.2 260 chao pousa s;kg 1.1 3.75 20 chao '' s;kl 1.9 3.5 330 chao cruz s;mb 7.1 8.6 260 em juntas s;mk 6.5 8.6 100 em cruz s !masc;jn 7.0 14.6 180 sen pousa s #plast;rg 7.9 14.6 200 sen cel s #plast +celular;sn fora;lb fora;vt fora;br fora;vl fora;bn fora;bB fora;pr fora|Do lado da pia, Tânia prepara o recheio na panela.
567|5.1 6.95 6.95 5.2 1.6 1.2|ca 6.8 6.0 250 em mexer s +panela;vd 6.9 5.15 320 em bebe n;bA ^vd o|Juscelino, de máscara, segura Dante, que não larga o copinho.
569|1.75 3.55 1.8 5.4 1.5 1.35*|gc 1.7 5.35 180 em joinha s|Na sala, Gui aprova: dois joinhas.` },
{ t: 'O gorro no jardim', h: '21h06', onde: 'Jardim', obj: 'pArvore pJantar', b: `
575|5.95 14.95 6.15 17 1.45 1.1|pa 6.15 16.75 200 sen '' l #coke !alto >sf;sf 6.2 17.12 190 em poegorro n;gc 5.45 16.95 170 sen '' s #coke;po 4.75 16.9 120 sen '' s #coke|Gu equilibra um gorro enorme na cabeça da Eliane.
576|5.8 15.0 5.8 17 1.35 1.15*|gc 5.5 16.75 180 sen '' l #coke;pa 6.15 16.75 185 sen pousa s #coke !-alto !hat;sf 7.1 17.6 220 em '' s|Gui e Eliane, de gorro, posam sob o varal de luzes.
577|5.8 14.9 5.8 17 1.4 1.2*|po 5.82 17.15 180 meia ab2 s;gc 5.5 16.75 180 sen '' l;pa 6.15 16.75 180 sen pousa s|Lito chega por trás e abraça os dois.
578|6.05 15.05 6.15 16.8 1.4 1.15*|pa 6.15 16.75 185 sen mesa s #coke !-hat !alto !vela;po 4.75 16.9 100 sen '' s #coke;gc 5.2 17.4 150 em '' s|O gorro comprido volta, e Eliane equilibra uma vela na cabeça.
580|5.65 15.25 6.25 16.9 1.3 1.05*|pa 6.15 16.75 195 sen mesaR s #coke !-alto !-vela;po 7.45 16.9 260 sen mesa s #coke;gc 4.6 15.2 200 em '' s;sf 4.2 16.0 110 em quadril s|A festa esvazia um pouco ali fora, e Eliane descansa o braço na mesa.
582|5.65 15.25 6.25 16.9 1.3 1.05*|pa 6.15 16.75 200 sen rosto s;po 7.45 16.9 255 sen mesa l|Mão no rosto, sorriso para a câmera.` },
{ t: 'Vinho na bancada', h: '21h21', onde: 'Varanda e cozinha', obj: 'pArvore pJantar', b: `
584|4.35 11.1 6.3 9.6 1.5 1.25|ca 5.35 10.25 300 em bebe n;bA ^ca x;vd 2.9 10.5 80 sen '' s #plast !-masc;ba 6.8 5.95 335 em '' n;gc 5.3 12.8 180 em '' s;mn 5.0 12.7 180 em '' s|A mesa da ceia está posta. Dante procura o colo da Tânia e dorme no ombro.
585|5.75 7.4 6.6 5.0 1.5 1.25|ba 6.78 6.3 320 em segura n +garrafa;gc 5.5 11.2 180 em '' s;mn 5.1 11.2 180 em '' s|Na ponta da ilha, a rolha não colabora: Mauro abre o vinho com a faca.
587|6.15 7.45 6.5 5.0 1.5 1.25|ba 6.78 6.3 345 em segura n +garrafa;gc 5.5 10.4 180 em '' s;mn 5.1 10.4 180 em '' s|Duas taças esperam ao lado da garrafa.
589|5.3 8.05 5.2 12 1.45 1.25*|gc 5.45 10.2 180 em maoD s;mn 5.05 9.95 180 em maoE s;tl 2.1 12.8 130 sen cruz n #plast;am 3.4 13.0 200 sen pousa s #plast;ca 3.9 13.3 200 sen bebe s #plast;bA ^ca n;rr 1.75 11.2 90 sen '' s #plast;ol 2.0 10.2 60 sen pousa s #plast|De mãos dadas, Gui e Lívia atravessam a varanda.` },
{ t: 'Mímica na sala', h: '21h34', onde: 'Sala', obj: 'pArvore pJantar', b: `
594|2.25 5.05 2.05 .4 1.5 1.0|kg 1.55 2.5 80 em juntas s;gc 3.2 2.95 270 sen pousa s #sofa;sf 3.2 2.2 275 chi cruz s #sofa;mn 3.15 3.62 280 dob pousa s #sofa;kl 3.45 .98 300 em '' s;ba 2.65 8.42 0 sen cel n #vime +celular;mb 5.4 9.0 160 em juntas s;mk 5.0 9.6 90 em cruz s|Leonel comanda a brincadeira diante do sofá.
596|2.5 4.75 3.1 .8 1.55 .9|kg 1.5 2.7 90 em quadril l;gc 3.2 2.95 275 sen rosto s;kl 3.45 .98 300 em nuca s|Uns adivinham, outros só assistem.
597|2.35 .95 1.35 5.6 1.6 .9|kg 1.25 2.75 100 em juntas s;gc 3.2 2.95 280 sen rosto n;sf 3.2 2.2 280 chi cruz n|No chão, o tapete com a girafa e os macacos; na mesa, os presentes à espera.` },
{ t: 'Chegam as visitas', h: '21h38', onde: 'Sala', obj: 'pArvore pJantar', b: `
600|1.8 3.0 1.55 .9 1.5 1.25*|mk 2.2 1.1 0 em taca s +taca !-masc;mb 1.65 1.08 0 em bebe s;bA ^mb o;kg 1.0 3.2 180 em '' s;gc 3.2 2.95 280 sen cel n #sofa +celular;kl 3.35 1.05 300 em '' s;ca 6.8 6.9 200 em '' n|Primeira foto oficial ao pé da árvore: Charles, Fernanda e Dante.
602|1.85 2.95 1.55 .9 1.5 1.25*|mk 2.2 1.1 0 em taca l;bA ^mb n|A taça de vinho do Charles entra no retrato.
603|1.65 2.95 2.9 .7 1.5 1.2|vt 3.42 1.12 325 em segura s +caixote <4.6,.7;lb 4.5 .7 280 em segura s +azul <5.2,.3;mk 2.12 1.3 330 em segura n +verdao !masc;mb 1.0 2.2 70 em bebe s;bA ^mb o;kl 4.6 1.0 270 em '' s|A porta se abre: Sheila e uma caixa de amaciante cheia de surpresas.
604|1.85 2.75 3.2 .7 1.5 1.2|vt 3.0 .95 320 em segura l;lb 3.35 .7 300 em segura s;kl 4.5 .7 90 em '' n;mk 1.9 3.0 330 em segura n|Leônidas corre à garagem para ajudar a descarregar.
605|1.6 2.7 1.45 .9 1.45 1.2*|mb 1.6 1.08 0 em bebe s;bA ^mb n;vt 2.7 2.4 270 em juntas s -;lb 2.9 1.9 280 em '' s -;kl 3.4 .9 300 em segura s +panda;mk 5.0 6.6 90 em '' n -|Mais uma, agora só Fernanda e Dante.
606|1.6 2.65 1.45 .9 1.45 1.2*|bA ^mb s|
607|1.65 2.65 1.45 .9 1.45 1.2*|mb 1.6 1.08 0 em bebe s;bA ^mb o|
608|1.8 2.95 1.55 .9 1.5 1.25*|vt 2.15 1.1 0 em abD s;mb 1.6 1.08 0 em bebe s;bA ^mb n;lb 2.9 2.2 260 em quadril s|Sheila se junta ao retrato.
609|1.95 3.15 1.75 .9 1.5 1.3*|lb 2.6 1.1 0 em abD s;vt 2.12 1.1 0 em abD s;bA ^mb s|E Léo, com o lobo-guará na camiseta, completa o quarteto.` },
{ t: 'Todo mundo na árvore', h: '21h41', onde: 'Sala', obj: 'pArvore pJantar', b: `
613|2.15 4.75 1.75 .8 1.55 .75*|sf 2.75 .72 0 agac cruz n;gc 2.25 .72 0 agac pousa s !hat;kg 2.7 1.45 5 ajob pousa n;kl 2.2 1.45 5 chao pousa s;br 1.75 1.5 10 chao bebe s !hat;bA ^br o;mb 2.9 4.6 200 em juntas s;vt 1.45 5.0 180 em '' s;lb 1.6 5.6 180 em '' s;mn 3.6 4.9 220 em '' s|Daniel larga a câmera e senta no chão com a turma.
614|2.15 4.8 1.7 .8 1.6 .75*|mn 1.38 1.72 10 chao pousa s;vl 1.22 2.15 340 ajob bebe s <4.6,.7;bB ^vl n;bn 3.2 .75 330 em '' s <4.6,.4;bA ^br s|Lívia, Jéssica e Luis Miguel fecham a roda.
618|1.75 2.95 1.5 .95 1.5 1.3*|mb 1.9 1.25 0 em bebe s;bA ^mb o;vl 1.38 1.22 0 em bebe s;bB ^vl n;kg 2.45 1.1 330 em '' n;br fora;kl 2.6 2.6 200 em '' s;gc 3.2 2.95 275 sen '' s #sofa;sf 3.2 2.2 275 sen cel n #sofa +celular;mn 1.0 3.6 120 chao '' s;bn 2.9 3.8 210 em '' s;vt 5.0 7.05 160 em '' s;lb 5.6 7.2 170 em '' s;ca 5.0 9.5 0 em '' s|Dante e Luis Miguel, frente a frente.
619|1.75 2.95 1.5 .95 1.5 1.3*|bA ^mb n;bB ^vl o|Um estuda o outro.
620|1.75 2.95 1.5 .95 1.5 1.3*|bA ^mb s;bB ^vl s;vl 1.38 1.22 0 em bebe l|E os dois são aprovados.` },
{ t: 'Um brinde na cozinha', h: '21h44', onde: 'Cozinha', obj: 'pArvore pJantar', b: `
621|4.9 6.9 7.2 6.05 1.55 1.3|lb 6.85 6.5 262 em taca n +taca;vt 6.8 5.75 @lb em taca s +taca;mk 6.2 7.25 170 em '' n;ba 2.65 8.42 0 sen taca s #vime +boneco;vd 2.0 9.2 60 sen pousa s #plast;mb 4.4 9.2 270 em bebe s;bA ^mb n;ol 1.8 9.85 70 sen pousa s #plast;rr 1.8 10.4 80 sen '' s #plast +lata;vl 2.6 4.75 340 em bebe s;bB ^vl n;bn 3.8 6.7 20 em '' s;am 2.4 13.1 170 sen pousa s #plast;ca 3.0 13.05 180 sen pousa s #plast;tl 2.0 12.75 160 sen '' s #plast +termico|Vinho tinto para Léo e Sheila, entre a ilha e a pia.
622|4.75 5.95 7.2 6.0 1.55 1.3*|lb 6.88 6.3 268 em '' s -;vt 6.72 5.9 272 em taca s +taca|
623|4.75 5.95 7.2 6.0 1.55 1.3*|vt 6.72 5.9 272 em brinde l +taca;lb 6.88 6.3 268 em abE s|Saúde!` },
{ t: 'A roda da varanda', h: '21h45', onde: 'Varanda', obj: 'pArvore pJantar', b: `
624|2.85 10.4 2.62 8.4 1.35 .95*|ba 2.65 8.42 0 sen taca l #vime +boneco;mk 3.55 8.42 0 sen beber s #vime +taca !-masc|Mauro brinda com um Papai Noel de pelúcia.
626|3.75 10.2 3.55 8.4 1.35 1.0*|mk 3.55 8.42 5 sen beber o +taca|Charles de olhos arregalados: o vinho foi aprovado.
627|3.75 10.6 1.8 9.1 1.4 1.05*|mb 2.3 8.92 35 em bebe s;bA ^mb n;vd 2.0 9.35 55 sen '' s #plast;ol 1.85 9.95 75 sen pousa s #plast|Ao lado da porta preta: Fernanda, Dante, Juscelino e Michelle.
628|3.75 10.65 1.8 9.1 1.4 1.05*|bA ^mb o|
629|2.65 11.0 2.75 14 1.45 1.0*|am 2.42 13.1 182 sen pousa s #plast;ca 2.92 13.05 178 sen pousa l #plast;rg 5.0 16.9 150 em '' s;pa 5.6 16.9 200 em '' s;jn 7.0 14.6 180 sen pousa s #plast|No pátio, Tânia encosta a cabeça na da Andrea.
630|3.7 10.6 1.8 10.2 1.4 1.0*|ol 1.85 9.95 85 sen pousa s +copo;rr 1.8 10.45 95 sen '' s +lata;vd 2.3 9.0 50 sen '' s #plast|Michelle e Renan, lado a lado.
631|3.7 10.6 1.8 10.2 1.4 1.0*|ol 1.85 9.95 85 sen pousa l|
633|3.25 12.8 1.8 11.7 1.4 1.1*|rr 1.8 11.15 60 sen brinde s #plast +lata;tl 1.95 12.62 130 sen brinde n #plast +termico|Renan e Fernando provam que copo térmico também brinda.
634|3.0 11.2 2.3 13.2 1.4 1.05*|tl 2.05 13.0 165 sen '' n #plast +termico;am 2.62 13.05 185 sen juntas s #plast;ca 3.6 13.6 200 sen '' s #plast|Fernando e Andrea.
635|3.0 11.1 2.3 13.2 1.45 1.05*|tl 2.05 13.0 165 sen '' s;am 2.62 13.05 185 sen juntas s|` },
{ t: 'Mesas do jardim', h: '21h47', onde: 'Jardim e pátio', obj: 'pArvore pJantar', b: `
637|6.1 14.95 6.3 17.2 1.45 1.2*|pa 6.25 16.85 185 sen pousa s #coke;rg 6.05 17.3 185 em ombro s;po 7.45 16.9 220 sen '' s #coke;sf 4.0 18.2 160 em cel n +celular;gc 3.0 2.9 270 sen cel n #sofa +celular;jn 8.95 14.75 235 sen pousa s #plast;vl 8.75 14.35 225 sen bebe s #plast;bB ^vl n;bn 7.9 13.1 10 sen mesa s #plast|Vinícius se apoia no ombro da Eliane, e o ventilador faz companhia.
638|6.15 14.9 6.3 17.2 1.4 1.25*|rg 6.05 17.3 185 em ombro l;pa 6.25 16.85 185 sen pousa s|
640|6.0 14.9 6.3 17.2 1.4 1.2*|rg 6.05 17.3 185 em ombro s;pa 6.25 16.85 190 sen pousa l|
643|7.0 15.4 8.8 13.6 1.45 1.0*|jn 8.75 15.0 250 sen pousa s #plast;vl 8.8 14.35 240 sen bebe s #plast;bB ^vl o;bn 8.0 13.05 340 sen mesa s #plast;mn 3.2 4.6 200 em '' s|Na mesa preta: Luzia, Jéssica com Luis Miguel no colo, Luis Ricardo e um lanche pela metade.` },
{ t: 'Jogo no celular', h: '21h50', onde: 'Sala', obj: 'pArvore pJantar', b: `
646|3.35 5.0 1.4 1.2 1.55 .95|gc .85 2.45 60 sen cel n #puff +celularF;sf 3.2 2.95 265 per '' s #sofa;kl 3.2 2.35 262 sen pousa s #sofa;kg 3.15 1.85 262 sen pousa s #sofa;mn 3.15 3.62 262 sen pousa s #sofa;mb 4.15 5.2 230 em '' s;vd 2.0 9.35 60 sen bebe s #plast;bA ^vd n;mk 4.3 5.75 220 em '' s !masc|Do pufe, Gui lê as perguntas; no sofá, ninguém pisca.
649|1.3 2.85 3.6 2.55 1.5 .85*|kl 3.2 3.72 275 sen '' s #sofa;mb 3.2 3.18 270 sen segura s #sofa +turma;kg 3.2 2.68 270 sen cruz s #sofa;mk 3.15 2.15 272 larg abE s #sofa !hat;sf 3.45 1.05 330 meia estende s;gc .85 2.45 75 sen '' s #puff;mn 1.2 4.2 160 em '' s|Presente adiantado no sofá, com direito a pé do Charles na lente.` },
{ t: 'Gorro, segunda rodada', h: '22h35', onde: 'Jardim', obj: 'pArvore pJantar', b: `
664|5.75 14.75 6.9 18 1.6 1.0|pa 6.35 17.1 110 sen poegorro l #coke !alto >vl;sf 6.3 17.6 180 em poegorro n;jn 5.05 16.75 170 em cel l +celular;vl 7.45 16.75 300 sen '' s #coke;rg 4.2 19.4 330 em orelha n +celular;po fora;bn 8.0 13.05 340 sen bebe s #plast;bB ^bn n;mk 2.6 15.6 20 em '' s;gc 4.6 13.0 0 em '' s;mn 4.0 12.8 0 em '' s;kg 5.0 11.0 0 em '' s;kl 5.5 10.6 0 em '' s;mb 5.2 13.2 330 em cel s +celular;ca 3.5 13.2 60 sen bebe s #plast;bA ^ca n;am 2.6 13.0 60 sen pousa s #plast;tl 2.0 12.8 60 sen '' n #plast;vt 6.0 8.6 0 em '' s;lb 5.4 8.6 0 em '' s;ol 1.8 10.2 60 sen pousa s;rr 1.8 10.8 60 sen '' s;vd 2.3 9.1 40 sen '' s #plast|A piada do gorro volta ao jardim. Alguém reparou que o Lito sumiu?` },
{ t: 'Papai Noel chegou', h: '22h37', onde: 'Pátio', obj: 'pJantar', b: `
676|4.85 15.7 1.6 16.9 1.5 1.25|pa 6.35 17.1 200 sen '' s #coke !-alto;sf 5.6 17.5 220 em cruz s;sn 1.85 16.55 95 em juntas s <-.3,16.8;mk 2.2 17.3 100 em alto l;mn 3.4 15.4 280 em boca l;kg 5.4 15.0 280 em '' o;kl 5.3 14.2 290 em '' o;gc 5.4 13.5 300 em palmas l|A porta do quarto se abre. Braços para o alto: ele chegou!
677|4.95 15.7 1.6 16.9 1.5 1.2|sn 2.1 16.4 100 em aceno s;mk 2.2 17.3 105 em alto l|
679|4.75 14.3 2.4 15.5 1.5 1.05|sn 2.95 15.75 110 meia alcanca s;mn 3.5 15.45 290 em alcanca l;mk 1.9 15.9 100 em palmas s|Lívia corre na frente.
680|4.75 14.3 2.8 15.6 1.5 1.0|sn 3.05 15.65 115 em abraco s;mn 3.38 15.5 300 em abraco s|O primeiro abraço é dela.
681|4.7 14.2 2.9 15.6 1.5 1.0|mn 3.38 15.5 180 em abraco s;sn 3.05 15.65 130 em abraco s|
683|4.55 11.9 3.2 13.6 1.5 1.0|sn 3.05 13.85 140 meia alcanca s;ca 3.5 13.2 330 sen bebe l #plast;bA ^ca o;mb 4.3 14.1 230 em filma l +celularF;mn 3.9 15.0 200 em '' s;mk 2.6 14.9 150 em '' s;kg 4.6 12.9 300 em '' s|Depois é a vez do Dante, que olha sem saber se confia.
684|3.0 11.6 3.55 13.6 1.35 .95|ca 3.5 13.2 190 sen come l #plast +pera;bA ^ca s;sn 3.6 14.4 60 em quadril s;mk 4.5 14.0 250 em '' s;mn 4.7 14.4 250 em '' s;gc 4.6 14.9 200 em '' s|Uma pera resolve o susto.
686|4.35 12.0 4.4 14.6 1.5 1.25*|gc 4.62 14.05 180 meia joinhaD s;sn 4.2 14.05 180 em joinhaD s;mk 3.2 15.2 170 em '' s|Joinha duplo com o Gui.` },
{ t: 'Fila do abraço', h: '22h38', onde: 'Entre o pátio e a varanda', obj: 'pJantar', b: `
690|5.05 10.7 5.0 13.2 1.45 1.15|sn 4.85 12.85 170 em abraco s;kg 4.95 12.52 350 em abraco s;mn 5.45 12.6 280 em estende l;kl 4.0 12.0 60 em '' s;mk 5.9 12.8 270 em '' s;mb 3.6 12.3 80 em cel s +celular;gc 5.6 14.0 230 em '' s|Leonel some dentro do abraço.
691|5.05 10.6 5.0 13.2 1.45 1.15*|sn 4.8 12.8 180 em abD s;kg 5.2 12.65 180 em '' s;mn 5.9 12.5 260 em '' s|
693|5.05 10.55 5.0 13.2 1.45 1.1*|kg 5.2 12.65 180 em '' s;sn 4.8 12.8 185 em abD l|
694|5.0 10.7 5.1 13.2 1.5 1.25|mk 5.55 12.7 280 em alcanca s;sn 4.85 12.7 90 em alcanca s;bA 5.2 12.7 180 solto o ^sn;kg 4.1 12.2 80 em '' s;ca 3.6 13.1 60 sen '' s #plast|Dante troca de colo.
696|5.0 10.7 5.1 13.2 1.5 1.25|sn 4.85 12.75 120 em bebe s;bA ^sn o;mk 5.5 12.9 260 em '' s|Olho no olho com o nariz vermelho.
697|5.0 10.7 5.0 13.2 1.5 1.25*|sn 4.85 12.75 165 em bebe l;bA ^sn n|
699|5.1 10.6 4.9 13.2 1.5 1.1|sn 4.7 12.65 30 em abraco s;mn 4.95 12.3 330 em abraco s;kg 5.15 12.95 220 em boca l;kl 5.45 13.05 230 em juntas l;mk 5.75 12.75 250 em bebe s;bA ^mk n|Agora vêm todos ao mesmo tempo.
702|5.1 10.6 4.9 13.2 1.5 1.1|sn 4.7 12.75 150 em abE s;mn 4.75 12.3 10 em abraco l;kl 5.2 12.85 200 em juntas s;kg 4.2 13.0 130 em '' s;bA ^mk o|
708|5.0 10.4 5.0 13.2 1.45 1.1*|mn 4.55 12.5 180 em '' s;sn 4.85 12.95 180 em ab2 s;kg 5.15 12.5 180 em '' s;kl 5.5 12.6 180 em juntas s;mb 5.35 13.35 190 em bebe s;bA ^mb n;mk 4.05 12.75 170 agac '' s;am 3.0 13.4 120 em '' s|A foto com as crianças, e Charles infiltrado de máscara no canto.
710|5.0 10.4 5.0 13.2 1.45 1.1*|mk 4.15 12.6 175 agac '' l;am 3.1 13.7 150 em cruz s;mn 4.55 12.5 180 em '' l|` },
{ t: 'Papai Noel na varanda', h: '22h39', onde: 'Varanda', obj: 'pJantar', b: `
714|4.55 8.05 4.4 11 1.5 1.2|sn 4.4 10.1 180 em ab2 s;lb 4.0 10.15 170 meia abE s;vt 4.82 10.15 190 meia abD s;kl 6.9 8.6 280 em '' s;kg 5.6 11.2 220 em '' s;mn 5.4 10.9 230 em '' s;mk 5.6 9.0 270 em '' s;mb 3.4 11.6 160 em bebe s;bA ^mb n|Léo, Papai Noel e Sheila conferem alguma coisa no chão.
717|4.5 7.95 4.4 11 1.5 1.15*|sn 4.4 10.1 180 em ab2 s;lb 4.0 10.15 180 em abE l;vt 4.82 10.15 180 em abD l|Agora sim, a foto: ele, baixinho entre dois altos.
721|4.3 8.0 4.4 11 1.5 1.0|sn 4.25 10.0 165 em alcanca s;mn 4.62 9.72 170 em segura l +turma;lb 3.55 8.42 0 sen '' s #vime;vt 5.6 10.4 250 em palmas s;rr 1.8 11.3 60 sen '' s #plast;tl 2.0 12.7 110 sen '' s #plast|Presente de panda e uma sacola colorida para a Lívia.
723|4.4 8.0 4.4 11 1.5 1.0*|sn 4.4 10.05 180 em abraco s;mn 4.45 9.68 180 em segura l +panda|` },
{ t: 'O embrulho do bebê', h: '22h40', onde: 'Jardim', obj: 'pJantar', b: `
727|4.85 14.75 5.0 17.0 1.5 .95|sn 4.6 16.15 75 meia segura s +turmao;bn 5.3 16.6 235 sen bebe s #coke;bB ^bn o;vl 6.6 16.95 250 sen '' s #coke;mn 5.8 13.6 330 em segura s;rg 7.2 17.2 230 em '' s|No escuro do jardim, um pacote quase do tamanho do Luis Miguel, no colo do Luis Ricardo.
731|4.95 14.75 5.0 17.0 1.5 .95|sn 4.6 16.15 75 meia estende l -;bn 5.3 16.6 225 sen segura l +turmao;bB ^bn s|Luis Miguel estuda a barba com muito cuidado.` },
{ t: 'De colo em colo', h: '22h41', onde: 'Varanda e cozinha', obj: '', b: `
733|5.75 7.6 5.0 12 1.55 1.2|sn 4.7 9.2 85 em segura s +dino;mk 5.55 9.0 290 em bebe s;bA ^mk o;lb 5.3 10.2 200 em '' s;vt 7.62 8.78 270 sen pousa s #wood;kl 6.6 8.5 280 em '' s;kg 4.4 8.3 60 em '' s;mb 6.1 7.15 340 em '' s;bn 4.8 16.7 230 sen bebe s;bB ^bn n;mn 3.4 10.2 80 em segura s|A caixa azul é maior que o dono, Dante.
740|5.7 7.7 5.0 12 1.55 1.2|sn 4.75 9.2 85 meia segura s +dino;lb 5.15 9.95 190 em '' s;bA ^mk s|Mãozinha no papel: é meu.
742|6.35 9.1 4.4 8.0 1.5 1.1*|sn 5.2 8.35 60 em ab2 s -;kl 5.42 8.72 65 em mostra s +fichas;kg 5.62 8.2 65 em mostra s +jogo;mk 6.4 10.0 230 em bebe s;bA ^mk n;lb 3.55 8.42 0 sen '' s #vime|Um jogo novo para Leônidas e Leonel: verdade ou mentira?
746|5.9 9.3 5.3 7.2 1.5 1.25*|mb 5.55 7.75 10 em bebe s;bA ^mb o;sn 5.15 8.1 20 em '' s;kl 4.3 9.6 200 em mostra s;kg 3.8 9.8 190 em mostra s;mk 6.7 8.7 260 em '' s|Na porta da cozinha, Dante acha a barba irresistível.
747|5.9 9.3 5.3 7.2 1.5 1.25|bA ^mb s;mb 5.55 7.75 15 em bebe l;sn 5.15 8.1 60 em rosto s|
748|5.9 9.3 5.3 7.2 1.5 1.25*|bA ^mb n;sn 5.15 8.1 20 em rosto s|
750|6.35 8.55 8.4 10.3 1.5 1.25*|sn 7.75 9.4 230 em joinhaD s;vt 7.32 9.85 225 em abE s;mb 5.6 8.7 120 em bebe s;bA ^mb n;kl 3.2 9.6 200 em '' s;kg 3.4 9.9 190 em '' s|Sheila, embrulho cor-de-rosa e um joinha.
753|6.2 8.6 8.4 10.2 1.5 1.25|sn 7.45 9.5 200 em selfie s +celularF;mb 7.5 9.05 330 em bebe s;bA ^mb o;vt 7.8 8.75 280 em '' s|Selfie do Papai Noel com Fernanda e Dante, braço esticado.
754|6.2 8.6 8.4 10.2 1.5 1.25|bA ^mb n;mb 7.5 9.05 330 em bebe l|
757|3.7 10.9 1.9 8.8 1.5 1.2*|sn 2.55 9.45 60 em abE s -;vd 2.05 9.75 55 em '' s;ba 2.65 8.42 10 sen cel n #vime +celular;mb 5.2 9.6 260 em bebe s;bA ^mb n;vt 5.6 9.9 260 em '' s|Juscelino ganha um abraço.
759|3.7 10.9 1.9 8.9 1.5 1.1|sn 2.55 9.45 55 em joinhaD s;vd 2.05 9.75 70 em maoD s +azulR|E um pacote azul.
760|5.55 7.55 6.6 11 1.5 1.25*|sn 5.75 9.1 190 em abE s;br 6.2 9.0 195 em joinhaD s !hat <5.6,6.9;vd 2.3 9.1 40 sen segura s #plast;kl 4.6 9.7 180 em '' s;mk 5.0 11.4 150 em '' s;mb 4.4 10.4 160 em bebe s;bA ^mb s|Daniel passa a câmera adiante e entra na foto.
761|5.55 7.55 6.6 11 1.5 1.25*|sn 5.75 9.1 190 em joinhaD s;br 6.2 9.0 195 em mostraD l +azulR|
762|5.55 7.55 6.5 11 1.5 1.2*|br 6.2 9.0 200 em mostraD l +mochila;sn 5.75 9.1 185 em joinhaD l;kl 5.35 9.75 180 em '' s|Era uma mochila.
763|4.9 10.9 5.5 6.5 1.5 1.25|sn 5.35 9.0 20 em estende s;lb 5.0 9.05 40 em alcanca l +azulR;mb 5.7 7.15 350 em bebe s;bA ^mb o;br fora|Léo recebe o pacote às gargalhadas.
766|4.9 10.9 5.5 6.5 1.5 1.25*|sn 5.4 9.0 0 em joinhaD s;lb 4.95 9.05 0 em maoD l +azulR;mb 3.9 5.6 20 em bebe s|
769|5.6 9.5 5.0 6.5 1.55 1.3*|sn 5.45 8.1 5 em mostra s +azul;mk 5.9 8.15 355 em estende o|Este embrulho gera dúvida no Charles.
773|5.9 9.1 5.1 14 1.5 1.25*|jn 5.6 11.05 185 em abE s;sn 5.2 11.0 185 em joinhaD s -;lb 3.55 8.42 0 sen segura s #vime +azul;mk 4.4 9.2 40 em '' s;vt 7.9 9.4 270 em '' s;pa 7.4 11.7 250 em '' s;ca 2.9 13.0 150 sen '' s #plast|Luzia também garante a sua.` },
{ t: 'Abrindo no chão', h: '22h47', onde: 'Varanda e sala', obj: 'papelChao', b: `
778|5.8 8.75 7.15 8.35 1.55 .45|mb 7.05 8.35 290 chao bebe s +livro;bA ^mb o;sn 7.2 9.0 215 em '' s;mn 2.3 2.9 60 agac '' s;gc 3.2 3.1 262 sen segura s #sofa +panda !hat;vt 8.12 10.0 270 sen pousa s #wood;pa 8.12 10.6 270 sen pousa s #wood;jn 6.4 12.9 200 em '' s|O melhor lugar da varanda é o chão: Fernanda e Dante com o livro de texturas no colo.
779|5.75 8.75 7.15 8.5 1.55 .5|sn 7.1 8.95 215 agac alcanca s;mb 7.05 8.35 290 chao bebe s +panda;bA ^mb n|Papai Noel agacha para ajudar.
780|5.75 8.75 7.15 8.5 1.55 .5|bA ^mb s;sn 7.1 8.95 230 agac '' s|
783|2.55 4.95 3.0 1.2 1.6 .7|gc 3.15 3.0 270 sen segura l #sofa +panda;mn 2.2 2.75 80 agac chaom s|Enquanto isso, na sala, Gui e Lívia rendem outro embrulho.
784|2.6 4.9 2.8 1.2 1.6 .7|gc 3.15 3.0 270 sen segura n;mn 2.25 2.6 0 agac chaom s|
785|5.7 8.75 7.15 8.5 1.55 .5*|mb 7.05 8.35 290 chao mostraD s +teclado;bA ^mb n;sn 7.1 8.95 270 agac '' s|Sacola, livro, pianinho: o saldo do Dante.` },
{ t: 'O presente misterioso', h: '22h49', onde: 'Varanda', obj: 'papelChao', b: `
786|6.55 10.35 8.5 10.35 1.55 1.05*|pa 8.12 10.6 270 sen segura l #wood +sacola;vt 8.12 10.0 270 sen pousa l #wood;sn 7.72 11.42 225 em ombro s;kl 7.6 8.9 60 em '' s|O pacote chega à Eliane, e a gargalhada vem antes de abrir.
788|6.55 10.35 8.5 10.35 1.55 1.05|pa 8.12 10.6 300 sen segura l;sn 7.72 11.42 170 em ombro s;vt 8.12 10.0 280 sen abE l|
789|6.55 10.4 8.5 10.35 1.55 1.05*|vt 8.12 10.0 270 sen estende l;pa 8.12 10.6 265 sen segura l;sn 7.72 11.42 230 em ombro l|Eliane e Sheila não conseguem ficar sérias.
794|6.35 9.9 7.4 8.0 1.5 1.25|sn 7.25 8.75 350 em '' n;mk 7.75 8.65 300 em estende s;mb 7.5 8.25 300 chao '' s;bA ^mb s|Hora de Papai Noel seguir viagem.
795|5.0 10.0 3.6 14 1.5 1.1|sn 4.3 12.2 340 em '' s;mk 3.85 12.15 40 meia estende s;tl 2.0 12.9 100 sen pousa s #plast;kl 8.12 9.4 270 sen cruz s #wood|
797|5.0 10.0 3.6 14 1.5 1.1|sn 3.2 14.9 330 em '' s;mk 2.9 15.2 330 em '' s|Ele se despede e some pelo pátio.
799|6.6 9.9 8.5 10.1 1.55 1.0|pa 8.12 10.6 275 sen palmas l #wood;vt 8.12 10.0 270 per boca l #wood;kl 8.12 9.4 250 sen cruz l #wood;sn 1.0 16.8 270 em '' s;mk 5.6 9.4 80 em '' s|Afinal, o que havia no pacote? Chinelos.
800|6.55 9.9 8.5 10.1 1.55 .85|pa 8.12 10.6 275 chi pousa l;vt 8.12 10.0 270 per pousa l;kl 8.12 9.4 265 sen cruz s;sn fora|Prova de tamanho na hora.
802|7.35 10.1 7.75 10.3 1.55 .05|mk 7.25 10.75 100 em '' s;vt 8.12 10.0 270 sen pousa s;pa 8.12 10.6 270 sen pousa s;po 2.4 15.0 160 em '' s <-.3,16.8|Três pares, um modelo só.` },
{ t: 'A prova do panetone', h: '23h04', onde: 'Varanda', obj: 'papelada', b: `
804|5.55 7.05 6.5 11 1.55 1.15|jn 5.55 8.35 0 em segura s +pan !venda;mk 6.1 8.2 330 em '' s;gc 7.62 8.78 300 sen '' s #wood;pa 8.12 10.6 270 sen pousa s;vt 8.12 10.0 270 sen pousa s;ba 2.65 8.42 0 sen cel n #vime +celular;lb 3.55 8.42 10 sen segura s #vime +azul;rr 1.75 10.55 90 sen pousa s #plast;po 5.0 13.0 190 em '' s;kg 6.6 7.0 0 em '' s;kl 6.78 6.6 0 em '' s;mn 5.0 7.3 20 em '' s;mb 4.8 13.6 200 em filma s +celularF;tl 2.0 12.7 110 sen pousa s #plast;am 2.6 13.0 150 sen pousa s #plast;ca 3.15 13.1 165 sen pousa s #plast;ol 3.9 13.5 180 sen pousa s #plast;sf 5.5 13.9 200 em cruz s;vl 6.6 16.95 220 sen bebe s #coke;bB ^vl n;bn 4.8 16.7 220 sen '' s #coke;rg 6.0 15.0 200 em '' s;vd 6.4 13.0 210 sen bebe s #plast;bA ^vd s|Regra da prova: de olhos vendados, levar o panetone até o quadrado no chão. Luzia começa.
809|4.6 12.75 3.5 9 1.55 .9|jn 3.2 10.5 100 incl chaom n;mk 5.6 8.0 0 em palmas l;rr 1.75 10.55 80 sen pousa l|Luzia vai com confiança e erra por um metro.
810|5.9 9.6 5.2 6 1.5 1.3|ba 5.55 8.4 20 em estende n - !venda;mk 5.35 8.1 25 em amarra s;jn 4.6 12.7 200 em palmas l !-venda|Próximo: Mauro, com a venda bem amarrada.
812|4.5 12.6 2.4 9 1.5 1.15|ba 3.15 10.6 250 em tiravenda s;rr 1.75 10.55 85 sen alto l;lb 3.55 8.42 0 sen palmas l|Ele descobre onde parou, e a torcida vai abaixo.
814|5.7 9.6 5.7 6 1.5 1.1|mn 5.75 8.25 0 em segura s +pan !venda;mk 5.5 8.05 40 meia amarra s;kg 6.15 7.08 0 em juntas s;ba 2.65 8.42 0 sen '' s #vime !-venda|Lívia recebe a caixa dourada.
816|4.6 12.7 4.0 8.5 1.55 .95|mn 3.95 10.0 350 em segura s +pan;mk 5.4 8.0 340 em '' s;kg 5.95 8.0 340 em juntas s;kl 6.4 7.95 340 em quadril s;po 6.3 8.55 330 em '' s;lb 3.55 8.42 0 sen cruz s|Passos curtos, braços firmes.
819|6.0 9.6 5.3 6.5 1.5 1.25|po 5.65 8.45 20 em segura n +pan !venda;mk 5.25 8.35 60 em boca s;mn 4.7 8.5 20 em '' s !-venda -;kl 6.3 7.3 0 em '' s|De volta à festa, Lito entra na disputa.
820|4.6 12.7 4.1 8.5 1.55 1.05|po 4.05 10.3 10 em segura n +pan;mk 5.3 8.1 330 em quadril l;mn 5.6 8.05 330 em '' s;kg 5.9 8.1 330 em '' s;rr 1.75 10.55 80 sen rosto l|Lito passou reto pelo quadrado...
821|5.2 11.6 3.6 14.2 1.5 1.1|po 4.25 13.1 340 em segura n +pan;mb 4.9 14.1 210 em filma l +celularF;am 2.6 13.0 90 sen pousa l;ca 3.15 13.1 80 sen pousa l;tl 2.0 12.7 80 sen pousa s;jn 5.9 13.2 260 em palmas l|...e atravessou o trilho até o pátio.
822|5.35 11.6 3.8 13.6 1.45 .8|po 4.35 13.2 120 incl chaom n +pan;am 2.6 13.0 80 sen palmas l;ca 3.15 13.1 80 sen palmas l;tl 2.0 12.7 80 sen palmas s|Entrega feita, no cômodo errado.
823|6.0 9.8 5.4 6.5 1.5 1.15|kg 5.75 8.45 10 em boca s !venda;mk 5.35 8.25 60 em amarra s;mn 6.2 8.4 330 em '' s;kl 4.7 9.0 60 em quadril s;po 4.6 12.6 200 em '' s - !-venda|Última chance para o Leonel.
824|4.85 14.95 4.85 17 1.4 1.0*|bn 4.8 16.7 195 sen bebe s #coke;bB ^bn s;vl 6.6 16.95 240 sen '' s;kg 4.6 9.6 340 em segura s +pan|Lá fora, Luis Miguel ri sozinho da confusão.
830|4.5 13.0 4.0 8.5 1.55 .75|kg 3.62 10.95 5 incl chaom s +pan;kl 2.75 9.9 40 salto alto l;mk 5.3 8.6 320 ajo palmas l;mn 5.75 8.4 330 em boca l;rr 1.75 10.55 80 sen palmas l;lb 3.55 8.42 0 sen palmas l;po 6.1 12.7 250 em palmas l|Leonel acerta dentro do quadrado! A varanda comemora.` },
{ t: 'Quadriciclo e garrafa vazia', h: '23h27', onde: 'Pátio e varanda', obj: 'mesaTroca papelada quadri', b: `
834|4.25 14.6 4.75 10 1.3 .7*|tl 1.75 12.75 90 sen '' s #plast;am 2.2 13.25 100 sen pousa s #plast;ca 2.8 13.75 120 sen pousa s #plast;ol 5.9 13.4 260 sen pousa s #plast;bA 4.45 13.1 355 moto '' o;vd 4.9 12.75 340 agac '' s;gc 5.4 9.4 270 meia chaom n;mb 3.3 9.2 60 em alcanca s -;kg 7.6 9.0 200 em '' s !-venda -;ba 6.7 5.3 340 em '' s;pr 2.65 8.42 5 sen pousa s #vime <4.6,.4;mk 1.9 8.6 20 sen '' s #vime;lb 3.55 8.42 5 sen '' s #vime;kl 3.9 9.0 200 em '' s;po 6.3 12.7 230 em '' s;mn 5.7 10.6 250 em '' s;jn 6.6 14.4 200 sen '' s #plast|Dante testa a direção; Juscelino é a equipe de apoio.
835|4.1 14.8 4.75 10 1.35 .65*|bA 4.45 13.1 355 moto '' s;vd 4.9 12.75 335 agac estende s;gc 5.4 9.4 270 em segura s +verdao|Atrás deles, a mesa de madeira vai se enchendo de embrulhos.
840|2.7 10.5 2.3 8.3 1.4 1.0*|pr 2.6 8.42 5 sen mostra l #vime +garrafa;mk 2.02 8.55 15 sen estende o #vime|Paula, recém-chegada, mostra a garrafa: vazia.
842|3.9 10.3 3.5 8.4 1.4 .95|lb 3.55 8.42 0 sen bebe s #vime;kl 3.55 8.6 0 colo2 mostra o #vimeK +garrafa;pr 2.6 8.42 0 sen pousa l -|Leônidas confere, contra a luz.` },
{ t: 'A troca de presentes', h: '23h33', onde: 'Varanda', obj: 'mesaTroca', b: `
843|4.3 8.1 3.7 13 1.6 1.0|rr 1.75 10.5 85 per cel n #plast +celular;tl 2.0 12.75 130 sen cruz n #plast;am 2.65 12.95 165 sen pousa s #plast;ca 3.2 13.0 175 sen cel s #plast +celular;ol 3.75 13.35 185 sen cel n #plast +celular;po 3.95 11.75 185 sen nuca s #plast;jn 5.0 12.75 205 sen nuca s #plast;mn 4.75 11.8 300 em '' l;pa 5.55 11.35 235 sen pousa l #plast;vl 5.4 15.0 195 sen '' s #plast;bn 6.1 15.0 200 sen bebe s #plast;bB ^bn n;rg 4.7 15.3 185 sen cel n #plast +celular;sf 3.4 17.2 170 em orelha n;vt 8.12 10.0 270 sen pousa s #wood;kg 8.12 10.6 270 sen pousa s #wood;gc 7.62 8.78 290 sen '' s #wood;lb 3.55 8.42 5 sen pousa s #vime;pr 2.65 8.42 5 sen pousa s #vime;mk 1.85 8.5 20 sen '' s #vime;kl 6.6 7.0 0 em '' s;mb 5.2 9.6 280 em segura s +gorroM;vd 6.7 12.9 215 sen bebe s #plast;bA ^vd x|Meia-noite se aproxima. A roda se forma em volta da mesa de presentes.
848|6.3 9.9 5.0 12.6 1.4 1.0|mb 5.05 10.85 20 em segura s +gorroM;mn 5.2 11.5 200 em estende x;pa 5.6 11.4 240 sen pousa l;jn 4.9 12.75 200 sen pousa n|Os nomes saem de dentro do gorro. Lívia sorteia de olhos fechados.
849|4.5 8.5 3.0 11.5 1.5 1.1|bn 3.15 9.55 90 em bebe s;bB ^bn o;mb 5.3 9.4 270 em segura s;po 3.95 11.75 185 sen pousa l;pr 2.65 8.42 20 sen pousa l;mn 4.9 11.8 230 em '' s|Luis Miguel é sorteado, e Luis Ricardo escolhe por ele.
852|4.6 8.9 2.6 11 1.5 1.15*|bn 3.0 9.5 95 em bebe l;bB ^bn n;mk 1.85 8.5 20 sen pousa s|
854|4.4 9.0 2.6 10.5 1.45 1.2|bn 3.0 9.6 95 em mostraD n +cacto;bB ^bn o|Açúcar e um cacto. Luis Miguel analisa.
855|4.4 9.0 2.6 10.8 1.45 1.2*|bn 3.0 9.6 100 em mostraD l +cacto;bB ^bn n|
856|3.2 8.75 5.0 12 1.5 .95|mn 4.95 9.7 270 em alcanca s;bn 6.1 15.0 200 sen bebe s;bB ^bn n;pa 5.6 11.4 235 sen palmas s;po 3.95 11.75 180 sen '' s|Lívia escolhe devagar.
857|4.9 9.3 2.5 9.4 1.5 .95|mn 3.2 9.6 90 em segura s +ciano;pr 2.65 8.42 20 sen pousa s;mk 1.85 8.5 30 sen '' s|
858|4.9 9.3 2.5 9.4 1.5 .95|mn 3.2 9.6 95 em mostra l +ciano|Caixa azul-clara, alegria imediata.
859|3.9 10.1 3.0 8.2 1.5 1.3*|lb 3.4 8.95 10 em segura s +cactoA;mn 4.75 12.0 200 sen segura s #plast +ciano;pr 2.4 8.42 10 sen pousa l|O açúcar e o cacto trocam de dono: agora são do Léo.
861|4.9 8.8 2.3 11 1.5 1.15*|am 3.05 9.55 100 em segura s +relogio;lb 3.55 8.42 10 sen segura s #vime +cactoA|Andrea leva o relógio de panetones.
862|4.6 8.8 2.8 11 1.5 1.25|am 3.05 9.6 110 em mostra o +canecaP|E ri da caneca com conselho de boleto.
863|4.6 8.6 3.0 11.5 1.5 1.2|mk 3.05 9.6 100 em orelha s +panda;am 2.65 12.95 165 sen mostraD s #plast +canecaP|Método científico do Charles: chacoalhar perto do ouvido.
864|3.6 8.6 2.7 11.5 1.5 1.2|mk 3.0 9.65 30 em segura s +papel;tl 2.0 12.75 140 sen pousa s;am 2.65 12.95 175 sen '' s|Petiscos para o cachorro. Ele aprova de longe.
867|4.9 8.7 2.6 11 1.5 1.15*|jn 3.05 9.55 95 em segura s +roxa;mk 1.85 8.5 20 sen segura s #vime +verdao;po 3.95 11.75 180 sen palmas s|Caixa roxa para a Luzia.
870|3.0 9.4 7 10.0 1.5 1.25*|lb 5.0 9.45 265 em segura s +potes;jn 4.95 12.75 205 sen segura s #plast +roxa;mn 4.35 12.0 195 sen segura s;vt 8.12 10.0 270 sen '' s;kg 8.12 10.6 270 sen '' s|Jogo de potes para o Léo: sorriso de quem venceu.
872|3.1 10.1 4.8 12.5 1.45 1.0|mb 5.1 11.25 330 em segura s +gorroM;mn 4.55 12.0 170 sen estende l #plast;jn 5.1 12.75 230 sen segura s;po 3.95 11.75 100 sen pousa s;sf 5.6 13.4 210 em '' s;lb 3.55 8.42 10 sen segura s #vime +potes|O gorro circula outra vez.
873|3.0 9.35 7 10.3 1.5 1.0|mn 4.95 10.35 250 em segura s +rosa;gc 7.62 8.78 280 sen pousa s;mb 5.4 8.9 280 em '' s;pa 8.12 11.2 270 sen filma s #wood +celularF|
874|4.6 10.4 4.8 13 1.4 .95*|jn 5.1 12.75 190 sen segura s #plast +roxa;mn 4.5 12.0 180 sen segura s #plast +roxa;sf 5.5 13.6 200 sen cruz s #plast;pa 5.6 11.4 235 sen '' s #plast|Duas caixas roxas, lado a lado.
876|3.6 9.9 7.5 10.0 1.5 1.3|sf 4.95 9.65 270 em mostra s +caneca;pa 8.12 10.6 270 sen pousa l #wood;gc 7.62 8.78 285 sen '' s|Gu ganha a caneca mais disputada da noite.
878|3.5 10.0 5.6 7 1.5 1.3|pr 4.4 8.95 320 em mostraD l +cafe;mb 5.3 8.2 330 em '' s;sf 5.5 13.6 200 sen mostraD s #plast +caneca|Caneca de viagem para a Paula.
879|3.0 9.4 7 9.6 1.5 1.1|kg 4.95 9.75 270 em segura n;mb 4.95 9.2 300 em alcanca s;pr 2.65 8.42 10 sen segura s #vime +cafe|Leonel abre o dele com ajuda da Fernanda.
880|1.75 9.6 5.0 7.6 1.4 1.15|kl 3.75 9.2 220 em mostra l +cafe;pr 2.65 8.42 60 sen alcanca l #vime -;lb 3.55 8.42 20 sen segura l;kg 8.12 10.6 270 sen segura s #wood +branca|E Leônidas rouba a caneca de viagem! Vale trocar.` },
{ t: 'Então é Natal', h: '00h00', onde: 'Varanda', obj: 'mesaFim papelada', b: `
881|3.4 10.1 5.4 7 1.45 1.15*|pr 3.9 8.95 340 em mostra l +cristar;mb 4.9 8.2 330 em aceno s;kl 5.9 8.1 330 em segura s +cafe|Meia-noite. Paula perde a caneca e ganha os copos.
882|2.6 9.9 4.6 13 1.4 .95|po 3.95 11.75 230 sen segura s #plast +azul;jn 5.1 12.75 220 sen segura l;mn 4.6 12.2 200 sen segura s #plast +ciano;pa 5.55 11.75 245 sen taca s #plast +caneca;sf 5.75 12.55 235 em ombro s -;pr 2.65 8.42 10 sen segura l #vime +cristar;vl 5.4 15.0 200 sen '' s #plast;kl 6.6 7.0 340 em segura s|Feliz Natal! Lito ganha um fone de ouvido.
883|2.6 9.9 4.6 13 1.4 .95|po 3.95 11.75 235 sen mostraD s +fone;pa 5.55 11.75 245 sen boca l;mn 4.6 12.2 215 sen segura s|
886|3.0 10.7 6.2 7.2 1.5 1.15|ca 5.05 8.9 315 em segura l +roxa;mb 4.75 8.4 340 em '' l;gc 7.62 8.78 280 sen '' s #wood;kl 5.9 7.3 340 em '' s|Tânia recebe a fruteira de cristal.
887|2.3 10.4 5.0 6.8 1.45 1.1|jn 4.75 8.5 230 em pousa l;ca 6.0 9.0 270 em segura s +roxa;kl 3.95 8.75 40 sen '' s #plast;lb 3.4 8.42 40 sen segura l #vime +potes;mb 5.6 7.9 320 em '' s|E Luzia já planeja roubar a fruteira.
888|4.85 8.9 2.3 10.4 1.5 1.1|vl 3.2 9.75 100 em bebe s;bB ^vl n;mn 3.75 9.05 330 em mostraD s +rosinha;pr 2.65 8.42 20 sen cruz n #vime +cristar;mk 1.85 8.5 30 sen segura s #vime +verdao;rr 1.75 10.5 85 sen cel n;tl 2.0 12.75 130 sen cel n +celular;jn 5.1 12.75 210 sen '' s #plast;bn 6.1 15.0 200 sen '' s;ca 3.2 13.0 175 sen segura s #plast +roxa|Jéssica escolhe, com Luis Miguel de ajudante no colo.
890|3.6 10.0 5.6 7.5 1.5 1.35*|rg 4.7 8.95 310 em mostraD s +jarro;mb 5.5 8.2 310 em segura s +turma;vl 5.4 15.0 200 sen bebe s #plast;bB ^vl n;mn 4.6 12.2 200 sen segura s #plast +ciano|Vinícius exibe o vasinho de sementes.
892|3.0 10.7 3.6 14 1.45 1.1|ca 3.2 12.9 180 sen estende o #plast -;am 2.6 12.95 175 sen cruz l #plast;jn 3.7 13.3 200 em segura l +roxa;ol 3.9 13.9 190 sen cel n #plast;rg 4.7 15.3 185 sen cel n #plast +celular|Roubo anunciado: Luzia leva a fruteira embora.
894|3.2 10.6 3.8 14 1.45 1.1|jn 4.0 12.95 190 em segura s +roxa;ca 3.2 12.9 200 sen pousa o|
895|2.5 9.6 4.8 13 1.45 1.1|ca 3.75 11.15 30 em estende s;po 3.95 11.75 215 sen segura l #plast +condim;jn 5.1 12.75 225 sen nuca l #plast;mn 4.6 12.2 215 sen segura l;pa 5.55 11.4 245 sen pousa l #plast;rg 7.4 11.7 250 em '' s|Tânia parte para o contra-ataque.
897|3.5 9.5 5.6 11.6 1.45 1.05|ca 5.1 10.95 50 em alcanca s;pa 5.55 11.4 235 sen segura l #plast +branca;mn 4.6 12.2 130 sen segura l;rg 7.6 11.7 200 em '' s;vt 8.12 10.0 280 sen '' s|E sai da roda com a caixa da Eliane.
898|3.6 9.8 3.4 13.6 1.45 1.2|am 2.95 11.95 80 em mostraD s +cacto;pa 4.3 11.4 280 em estende l +arma;ca 3.2 12.9 180 sen segura s #plast +branca;vl 5.0 15.4 190 em '' s|Duelo na varanda: o cacto da Andrea contra o acendedor da Eliane.
899|3.0 10.8 6.4 9.3 1.5 1.25|am 4.85 9.35 330 em mostra s +condim;pa 5.55 11.4 240 sen pousa s #plast;vt 7.8 9.6 260 em segura l +panda;mb 5.7 8.3 330 agac '' s;gc 7.62 8.78 280 sen pousa s|O conjunto de temperos fica com a Andrea.
901|2.6 9.7 4.7 13 1.45 1.1|gc 4.55 10.75 330 em '' s;po 3.95 11.75 200 sen estende s #plast +fone;am 2.65 12.95 165 sen segura s #plast +condim;pa 5.6 11.3 60 em '' s;mn 4.6 12.2 210 sen segura s;sf 5.75 12.7 220 em '' s|Vez do Gui.
904|3.6 9.8 7 10.5 1.5 1.3|gc 4.95 10.35 265 em segura n +foil;pa 6.3 12.6 220 sen pousa s #plast;rg 6.75 12.6 225 sen taca s #plast +copo;vt 8.12 10.0 270 sen rosto s #wood;kg 8.12 10.6 270 sen '' s #wood -|Papel brilhante, suspense.
906|3.6 9.8 7 10.5 1.5 1.35|gc 4.95 10.35 270 em aceno l +nota50|Gui tira 50 reais e comemora com a nota no alto.
909|3.5 9.7 7 10.6 1.5 1.3|gc 4.95 10.35 275 em aceno l +nota50;pa 6.3 12.6 230 sen palmas l;rg 6.75 12.6 230 sen '' l|
910|3.4 9.6 7 10.6 1.5 1.3*|gc 4.95 10.35 270 em aceno l +nota50;pa 6.3 12.6 235 sen palmas l|
911|2.9 9.9 5.4 12 1.5 1.3|po 4.25 11.0 235 em topo s +naCabeca;gc 7.62 8.78 285 sen '' s #wood;mb 5.6 10.1 270 em '' l;pa 5.55 11.8 240 sen pousa l #plast;rg 5.9 12.5 225 sen '' l #plast;sf 5.3 13.3 215 em '' s;jn 5.0 12.75 220 sen segura s #plast +roxa|Lito equilibra o presente na cabeça.
913|2.9 9.9 5.4 12 1.5 1.3|po 4.5 10.9 60 em quadril l +naCabeca|E desfila.
914|2.9 9.9 5.4 12 1.5 1.3|po 4.6 11.0 100 em estende l +naCabeca|
917|3.2 9.9 5.4 12 1.5 1.35|po 4.4 11.0 230 em aponta s +caneca;mn 4.75 12.3 215 sen palmas o #plast;pa 5.5 11.8 240 sen rosto l;kg 8.12 10.6 265 sen '' l|Outra caneca! Ele aponta para o céu e agradece.
918|3.2 9.9 5.4 12 1.5 1.35|po 4.4 11.0 215 em aponta s +caneca|
919|3.2 9.9 5.4 12 1.5 1.35|po 4.4 11.0 235 em aponta l +caneca;rg 5.9 12.5 225 sen palmas l;vt 8.12 10.0 275 sen boca l|
923|2.2 10.6 5.0 7.4 1.45 1.1|gc 3.75 9.3 235 meia segura l +cristar;pr 2.75 8.5 50 sen alcanca l #vime -;kl 4.35 8.55 320 sen '' s #plast;lb 3.55 8.42 20 sen '' l #vime -;mb 6.6 8.35 300 agac '' s;po 3.95 11.75 200 sen segura s #plast +caneca;cao 6.0 8.75|Último roubo da noite, e o cachorro acompanha de perto.
924|2.9 10.3 5.4 7.4 1.5 1.25|pr 4.95 9.1 310 em estende s +foilR;gc 7.62 8.78 270 sen segura s #wood +cristar;mb 6.4 8.4 90 agac '' s|Paula aceita a troca. Mais ou menos.
926|3.3 10.6 4.1 11.4 1.35 .75|po 3.95 11.75 215 sen cel s #plast +celular;pa 5.55 11.4 240 sen pousa s #plast;pr 2.65 8.42 10 sen segura s #vime +foilR|A caneca vem parar na sua mão.
927|3.3 10.6 4.1 11.4 1.35 .75|pa 5.55 11.4 240 sen pousa l|Então é Natal, e o que você fez?` },
{ t: 'Feliz Natal', h: '00h17', onde: 'Varanda', obj: 'papelada', fim: 1, b: `
FIM|4.0 8.35 4.2 12.5 1.6 1.15*|po 4.0 11.3 180 em aceno l;sf 5.3 12.9 185 em aceno s;pa 5.0 11.3 190 em palmas l;rg 5.5 11.6 195 em alto l;jn 4.5 11.6 185 em palmas l;mn 4.3 10.75 180 salto alto l -;kg 4.85 10.75 185 salto alto l -;kl 3.4 10.75 170 em aceno s -;ca 3.5 11.6 175 em palmas l -;am 3.0 11.3 165 em palmas s -;tl 2.6 11.7 160 em aceno s -;rr 2.2 10.9 140 em joinhaD s -;ol 2.5 10.6 145 em aceno s -;vd 3.0 12.6 170 em bebe s;bA ^vd s;vl 4.1 12.7 180 em bebe s;bB ^vl s;bn 4.6 12.8 180 em abD s;mb 5.7 10.9 205 em aceno l;mk 5.9 11.4 205 em alto l;vt 6.0 8.95 270 em aceno s;lb 2.0 9.9 120 em aceno s;pr 2.3 9.3 110 em palmas l -;gc 5.5 10.45 215 em joinha l -;ba 2.65 8.42 60 sen aceno s #vime -;br 3.75 12.2 175 em aceno s <5.6,6.9;cao 4.0 9.9|Todo mundo olha para você.` }
];
/* ---- quem aparece em cada foto e quanto do corpo entra: principais:altura do recorte (m):ao fundo:folga em cima:giro forçado ---- */
const QUADROS = `ca vd bA mesa=5.6,5.3:1:
ca vd bA mesa=5.9,5.4:1:
gc:.78
sf pa:1.15
gc pa:.7
gc po pa:.9
pa:.92
pa:.78:po
pa:.78:po
ca bA:1
ba:.98
ba:1.08
gc mn:1.4:tl am ca bA ol rr
kg mn gc sf kl:1.5
mn gc sf kl:1.1
kg sf gc mn:1.3
mk mb bA arv:.98
mk mb bA arv:.98
vt mk:1.08
vt kl:1.12
mb bA arvm:.98
mb bA arvm:.98
mb bA arvm:.98
vt mb bA arv:1.05
lb vt mb bA arv:1.2
sf gc kg kl br bA:1.15
sf gc kg kl br bA mn vl bB:1.2
mb bA vl bB:.95:kg
mb bA vl bB:.95
mb bA vl bB:.95
lb vt:.98
lb vt:.98
lb vt:.98
ba:1.02
mk:.88
mb bA vd ol:1.15
mb bA vd ol:1.15
am ca:.98:rg pa
ol rr:1.02
ol rr:1.02
rr tl:.98
tl am:.98
tl am:1.18
rg pa:1.18
rg pa:1.18
rg pa:1.08
jn vl bB bn:1.18
sf kl kg mn gc:1.25
kl mb kg mk sf:1.2
jn pa sf vl:1.5
sn mk:1.3::.45
sn mk:1.3::.45
sn mn:1.35:mk
sn mn:1.35:mk
sn mn:1.32
sn ca bA:1.15:mb:0:-62
ca bA:.98:sn mk mn
sn gc:.98:mk
sn kg mn:1.32
sn kg:1.22
sn kg:1.28:mk
sn bA mk:1.02:sf
sn bA mk:1.02
sn bA:.98:mk
sn mn kg kl mk bA:1.32
sn mn kl mk bA:1.32:ca kg
sn mn kg kl mb bA:1.18:mk
sn mn kg kl mb bA mk:1.18:am
lb sn vt:1.22
lb sn vt:1.48
sn mn:1.65:rr tl
sn mn:1.65:rr tl
sn bn bB:1.4
sn bn bB:1.22
sn mk bA:.98
sn lb bA mk:.98
kl kg sn:1.18
mb bA sn:1.02
mb bA sn:1.02
mb bA sn:1.02
vt sn:1.02
sn mb bA:1.18::.2
sn mb bA:1.18::.2
sn vd:.98:ba
sn vd:1.38:ba
sn br:1.08::.12
sn br:1.08::.12
sn br:1.12:kl am ca
sn lb:1.02:mb bA
sn lb:1.02
mk sn:.92
sn jn:.95:ca
mb bA:.8
sn mb bA:1
sn mb bA:1
gc mn:.95
gc mn:.95
sn mb bA:1.05
sn pa vt:1.35
sn pa vt:1.35
sn pa vt:1.35
sn mk:1.08
sn mk:1.65:tl
sn mk:1.65:tl
pa vt kl:1.15
pa vt kl:1.32
=:0:mk pa vt
jn mk:1.18:pa vt gc
jn rr:1.4:mk lb ba kg
ba mk:1.05
ba rr:1.65:lb
mk mn kg:1.7
po mn ba:1.8:mk kg kl lb rr
mk po:1.18:kl
po mk ba:1.8:mn kl kg lb rr
tl po mb:1.75:am ca
po ca am:1.3:tl mb
mk kg mn kl:1.6
bn bB:.98
mk kg kl rr:1.7:mn lb ba
vd bA:1:kg gc
vd bA:1.1:gc
pr mk:1.08:kl
kl lb:.95::0:30
rr tl am po mn pa:1.4:ol ca sf jn vl
pa mn jn:1.02:mb vl ca ol:0:0
bn bB po:1.3:pr rr tl ca am jn
bn bB:1.08:pr rr tl
bn bB:.98:pr mk rr
bn bB:.98:mk rr tl am
mn po jn:1.05:pa kg vt vl am ca
mn:.95:pr mk rr tl
mn:.95:pr mk rr
lb:1.02:pr
am:1.12:lb rr tl ca sf
am:.85:rr ca tl
mk:1.12:pr am po jn ca
mk:1.18:tl am ca rr
jn:.98:pr rr tl am ca
lb:1.08:kg vt
po jn mn mb:1.28:sf kg
mn gc:1.2:kg vt pa
jn mn:.98:sf po vl
sf:.98:pa gc
pr:.98:mb
kg mb:1.12:vt gc
kl lb pr:1.3
pr:1.08:mb kl
po jn mn pa sf:1.3:vl bn
po jn mn pa sf:1.3:vl bn
mb ca:1.42:gc
jn kl lb:1.38
mn vl bB:.98:pr mk rr tl
rg:1.02:mb
am ca jn:1.3:vl bn ol
ca jn:1.3:ol
ca po mn pa:1.4:vl rg jn
mn pa ca:1.18:rg vt jn
am ca pa:1.22:vl
am:.98:vt gc mb
po mn gc:1.42:sf vl pa
gc:1.12:kg vt pa rg
gc:1.22:vt pa:.15
gc:1.32:vt pa rg:.12
gc:1.32:vt pa rg:.12
po mb jn:1.38:sf vt rg pa:.4
po jn:1.35:sf vt pa:.4
po jn:1.35:sf vt pa:.4
po:.98:sf rg kg jn pa mn:.3
po:.98:sf jn kg:.42
po:1.02:sf jn rg vt:.42
gc kl pr lb:1.38:mb
pr:1.22:gc
=:0:po pa
=:0:po pa`.split('\n');
