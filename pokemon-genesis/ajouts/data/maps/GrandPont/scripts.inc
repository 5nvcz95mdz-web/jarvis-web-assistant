GrandPont_MapScripts::
	.byte 0

GrandPont_EventScript_Marin::
	lock
	faceplayer
	dire Genesis_Texte_Marin
	defi TRAINER_VALLEE_YVON, Genesis_Texte_DefiYvon, Genesis_Texte_PerduYvon, Genesis_Texte_ApresYvon
	release
	end

@ Les points étaient là avant le pont : « Garde mon nom »
GrandPont_EventScript_Parapet::
	lockall
	dire Genesis_Texte_Parapet
	closemessage
	braillemessage GrandPont_Braille_GardeMonNom
	waitbuttonpress
	closebraillemessage
	goto_if_unset FLAG_RECIT_ALPHABET, GrandPont_EventScript_ParapetSansAlphabet
	goto_if_set FLAG_RECIT_PARAPET, GrandPont_EventScript_ParapetLu
	dire Genesis_Texte_ParapetQuestion
	choisir Genesis_Choix_Dechiffrer, Genesis_Choix_ChercherEncore
	goto_if_ne VAR_RESULT, 0, GrandPont_EventScript_ParapetFin
GrandPont_EventScript_ParapetLu::
	playse SE_PIN
	dire Genesis_Texte_ParapetLu
	goto_if_set FLAG_RECIT_PARAPET, GrandPont_EventScript_ParapetFin
	setflag FLAG_RECIT_PARAPET
	scene SCENE_NOTE, 10
GrandPont_EventScript_ParapetFin::
	closemessage
	releaseall
	end

GrandPont_EventScript_ParapetSansAlphabet::
	dire Genesis_Texte_ParapetSansAlphabet
	closemessage
	releaseall
	end

GrandPont_Braille_GardeMonNom:
	brailleformat 4, 6, 26, 13, 6, 9
	.braille "GARDE MON NOM$"
