@ ---------------------------------------------------------------------
@ Pokémon Genesis : raccourcis de mise en scène pour les scripts du récit
@ ---------------------------------------------------------------------

	@ Dialogue ou récit, une bulle après l'autre
	.macro dire texte:req
	msgbox \texte, MSGBOX_DEFAULT
	.endm

	@ Demande au moteur 3D : carton d'acte, vague, plan de caméra, image... (SCENE_*)
	.macro scene quoi:req, argument=0
	setorcopyvar VAR_0x8004, \quoi
	setorcopyvar VAR_0x8005, \argument
	special Genesis_MettreEnScene
	.endm

	@ Deux personnages se tournent l'un vers l'autre
	.macro se_regarder a:req, b:req
	setorcopyvar VAR_0x8004, \a
	setorcopyvar VAR_0x8005, \b
	special Genesis_SeRegarder
	delay 8
	.endm

	@ Un personnage se tourne ; la direction peut être une variable
	.macro se_tourner qui:req, sens:req
	setorcopyvar VAR_0x8005, \sens
	setorcopyvar VAR_0x8004, \qui
	special Genesis_SeTourner
	.endm

	@ Un personnage rejoint une case par le plus court chemin (0 marche, 1 course)
	.macro rejoindre qui:req, x:req, y:req, allure=0
	setorcopyvar VAR_0x8004, \qui
	setorcopyvar VAR_0x8005, \x
	setorcopyvar VAR_0x8006, \y
	setorcopyvar VAR_0x8007, \allure
	special Genesis_TrouverChemin
	applymovement \qui, gGenesisChemin
	waitmovement 0
	.endm

	@ Avance l'horloge jusqu'à cette heure, jamais en arrière
	.macro regler_heure h:req, m=0
	setvar VAR_0x8004, \h
	setvar VAR_0x8005, \m
	special Genesis_ReglerHeure
	.endm

	@ Choix du joueur, au-dessus du dialogue : VAR_RESULT vaut 0, 1, 2...
	.macro choisir textes:vararg
	dynmultichoice 29, 7, TRUE, 6, 0, DYN_MULTICHOICE_CB_NONE, \textes
	.endm

	@ Surnom du compagnon dans STR_VAR_1 ; VAR_RESULT dit s'il marche avec nous
	.macro compagnon
	specialvar VAR_RESULT, Genesis_CompagnonPresent
	.endm

	@ Un habitant propose un combat, une fois ; après la défaite il ne le propose plus
	.macro defi dresseur, propose, perdu, apres
	goto_if_defeated \dresseur, .Ldefi_fin\@
	goto_if_unset FLAG_SYS_POKEMON_GET, .Ldefi_fin\@
	dire \propose
	choisir Genesis_Choix_Combattre, Genesis_Choix_PlusTardDefi
	goto_if_ne VAR_RESULT, 0, .Ldefi_fin\@
	closemessage
	trainerbattle_no_intro \dresseur, \perdu
	dire \apres
.Ldefi_fin\@:
	.endm

	@ Un habitant parle, et le Carnet retient ce qu'il a dit d'un absent
	.macro parle texte, indice
	lock
	faceplayer
	dire \texte
	indice \indice
	.endm

	.macro indice drapeau
	call_if_unset \drapeau, Genesis_EventScript_IndiceNouveau
	setflag \drapeau
	.endm
