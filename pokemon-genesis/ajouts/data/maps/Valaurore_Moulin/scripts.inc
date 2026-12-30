Valaurore_Moulin_MapScripts::
	map_script MAP_SCRIPT_ON_TRANSITION, Valaurore_Moulin_OnTransition
	map_script MAP_SCRIPT_ON_FRAME_TABLE, Valaurore_Moulin_OnFrame
	.byte 0

@ La table occupe (5-6, 4-5) ; chaises en (4,4), celle de l'absente, (4,5), (7,4) et (7,5)
Valaurore_Moulin_OnTransition:
	setflag FLAG_CACHE_BASILE_MOULIN
	setflag FLAG_CACHE_OREE_MOULIN
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_RENDU, Valaurore_Moulin_EventScript_TousLesDeux
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_SOUPER, Valaurore_Moulin_EventScript_ATable
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_NUIT, Valaurore_Moulin_EventScript_DansLaNuit
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_REVEIL, Valaurore_Moulin_EventScript_BasileSeul
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_MATIN, Valaurore_Moulin_EventScript_BasileSeul
	gettimeofday
	goto_if_lt VAR_0x8000, TIME_EVENING, Genesis_EventScript_Fin
	clearflag FLAG_CACHE_BASILE_MOULIN
	goto_if_ne VAR_GENESIS_CERFVOLANT, CERFVOLANT_FINI, Genesis_EventScript_Fin
	clearflag FLAG_CACHE_OREE_MOULIN
	end

Valaurore_Moulin_EventScript_TousLesDeux::
	clearflag FLAG_CACHE_BASILE_MOULIN
	clearflag FLAG_CACHE_OREE_MOULIN
	end

Valaurore_Moulin_EventScript_BasileSeul::
	clearflag FLAG_CACHE_BASILE_MOULIN
	end

Valaurore_Moulin_EventScript_ATable::
	clearflag FLAG_CACHE_BASILE_MOULIN
	clearflag FLAG_CACHE_OREE_MOULIN
	setobjectxyperm LOCALID_MOULIN_BASILE, 7, 4
	setobjectmovementtype LOCALID_MOULIN_BASILE, MOVEMENT_TYPE_FACE_LEFT
	setobjectxyperm LOCALID_MOULIN_OREE, 7, 5
	setobjectmovementtype LOCALID_MOULIN_OREE, MOVEMENT_TYPE_FACE_LEFT
	end

Valaurore_Moulin_EventScript_DansLaNuit::
	clearflag FLAG_CACHE_BASILE_MOULIN
	clearflag FLAG_CACHE_OREE_MOULIN
	setobjectxyperm LOCALID_MOULIN_BASILE, 7, 4
	setobjectmovementtype LOCALID_MOULIN_BASILE, MOVEMENT_TYPE_FACE_LEFT
	setobjectxyperm LOCALID_MOULIN_OREE, 5, 2
	setobjectmovementtype LOCALID_MOULIN_OREE, MOVEMENT_TYPE_FACE_DOWN
	end

Valaurore_Moulin_OnFrame:
	map_script_2 VAR_GENESIS_CERFVOLANT, CERFVOLANT_RENDU, Valaurore_Moulin_EventScript_Souper
	map_script_2 VAR_GENESIS_CERFVOLANT, CERFVOLANT_REVEIL, Valaurore_Moulin_EventScript_Matin
	.2byte 0

@ --- I-4 : trois assiettes --------------------------------------------------------------------
Valaurore_Moulin_EventScript_Souper::
	lockall
	rejoindre LOCALID_PLAYER, 4, 6
	se_regarder LOCALID_MOULIN_BASILE, LOCALID_PLAYER
	dire Genesis_Texte_BasileTroisBonds
	gettimeofday
	copyvar VAR_0x8009, VAR_0x8000
	call_if_lt VAR_0x8009, TIME_EVENING, Valaurore_Moulin_EventScript_Carottes
	setflag FLAG_GENESIS_HEURE_FIGEE
	dire Genesis_Texte_BasileAssieds
	closemessage
	rejoindre LOCALID_PLAYER, 4, 4
	turnobject LOCALID_PLAYER, DIR_EAST
	dire Genesis_Texte_BasilePasLa
	closemessage
	delay 30
	applymovement LOCALID_PLAYER, Valaurore_Moulin_Movement_ChangerDeChaise
	waitmovement 0
	dire Genesis_Texte_BasileLa
	closemessage
	rejoindre LOCALID_MOULIN_OREE, 7, 5
	turnobject LOCALID_MOULIN_OREE, DIR_WEST
	rejoindre LOCALID_MOULIN_BASILE, 7, 4
	turnobject LOCALID_MOULIN_BASILE, DIR_WEST
	copyobjectxytoperm LOCALID_MOULIN_OREE
	copyobjectxytoperm LOCALID_MOULIN_BASILE
	playse SE_CLICK
	dire Genesis_Texte_Assiettes
	dire Genesis_Texte_BasileTroisJours
	choisir Genesis_Choix_CombienDeTemps, Genesis_Choix_QuiCa
	call_if_ne VAR_RESULT, 0, Valaurore_Moulin_EventScript_MaFemme
	dire Genesis_Texte_BasileEnRetard
	closemessage
	delay 60
	dire Genesis_Texte_OreeSalee
	dire Genesis_Texte_BasileOui
	dire Genesis_Texte_OreeSaleeNotre
	dire Genesis_Texte_SouperFini
	dire Genesis_Texte_BasileFaisComme
	closemessage
	setvar VAR_GENESIS_CERFVOLANT, CERFVOLANT_SOUPER
	releaseall
	end

Valaurore_Moulin_EventScript_Carottes::
	dire Genesis_Texte_BasileEpluche
	closemessage
	fadescreen FADE_TO_BLACK
	regler_heure 19, 40
	delay 30
	fadescreen FADE_FROM_BLACK
	dire Genesis_Texte_Carottes
	return

Valaurore_Moulin_EventScript_MaFemme::
	dire Genesis_Texte_BasileMaFemme
	return

Valaurore_Moulin_Movement_ChangerDeChaise:
	walk_left
	walk_down
	walk_right
	step_end

Valaurore_Moulin_EventScript_Photo::
	goto_if_set FLAG_RECIT_PHOTO, Valaurore_Moulin_EventScript_PhotoEncore
	lockall
	setflag FLAG_RECIT_PHOTO
	scene SCENE_IMAGE, 2
	dire Genesis_Texte_Photo
	scene SCENE_IMAGE, 0
	closemessage
	scene SCENE_NOTE, 7
	releaseall
	end

Valaurore_Moulin_EventScript_PhotoEncore::
	msgbox Genesis_Texte_PhotoEncore, MSGBOX_SIGN
	end

Valaurore_Moulin_EventScript_Oree::
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_SOUPER, Valaurore_Moulin_EventScript_OreeDort
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_NUIT, Valaurore_Moulin_EventScript_OreeDebout
	msgbox Genesis_Texte_OreeSoir, MSGBOX_NPC
	end

Valaurore_Moulin_EventScript_OreeDort::
	msgbox Genesis_Texte_OreeDort, MSGBOX_SIGN
	end

Valaurore_Moulin_EventScript_OreeDebout::
	msgbox Genesis_Texte_OreeDebout, MSGBOX_NPC
	end

Valaurore_Moulin_EventScript_Basile::
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_SOUPER, Valaurore_Moulin_EventScript_BasileParle
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_NUIT, Valaurore_Moulin_EventScript_BasileDort
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_MATIN, Valaurore_Moulin_EventScript_BasileOreePartie
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_FINI, Valaurore_Moulin_EventScript_BasileSoir
	msgbox Genesis_Texte_BasileChampAvant, MSGBOX_NPC
	end

Valaurore_Moulin_EventScript_BasileDort::
	msgbox Genesis_Texte_BasileDort, MSGBOX_SIGN
	end

Valaurore_Moulin_EventScript_BasileOreePartie::
	msgbox Genesis_Texte_BasileOreePartie, MSGBOX_NPC
	end

Valaurore_Moulin_EventScript_BasileSoir::
	msgbox Genesis_Texte_BasileSoir, MSGBOX_NPC
	end

@ La petite dort : Basile parle, chante, et la nuit commence
Valaurore_Moulin_EventScript_BasileParle::
	lockall
	se_regarder LOCALID_MOULIN_BASILE, LOCALID_PLAYER
	call_if_set FLAG_RECIT_PHOTO, Valaurore_Moulin_EventScript_BasileTuRegardes
	call_if_ge VAR_GENESIS_VERA, 1, Valaurore_Moulin_EventScript_ParlerDeVera
	closemessage
	fadescreen FADE_TO_BLACK
	hideobjectat LOCALID_MOULIN_OREE, MAP_VALAURORE_MOULIN
	rejoindre LOCALID_MOULIN_BASILE, 4, 2
	turnobject LOCALID_MOULIN_BASILE, DIR_NORTH
	turnobject LOCALID_PLAYER, DIR_NORTH
	delay 20
	fadescreen FADE_FROM_BLACK
	fadeoutbgm 1
	dire Genesis_Texte_BasileChante
	dire Genesis_Texte_Berceuse
	setflag FLAG_RECIT_BERCEUSE
	closemessage
	delay 40
	se_regarder LOCALID_MOULIN_BASILE, LOCALID_PLAYER
	choisir Genesis_Choix_QuiEstNeree, Genesis_Choix_CestJoli
	copyvar VAR_0x8009, VAR_RESULT
	call_if_eq VAR_0x8009, 0, Valaurore_Moulin_EventScript_Neree
	call_if_ne VAR_0x8009, 0, Valaurore_Moulin_EventScript_Joli
	dire Genesis_Texte_BasilePrenom
	closemessage
	fadescreenspeed FADE_TO_BLACK, 4
	clearflag FLAG_GENESIS_HEURE_FIGEE
	regler_heure 2, 0
	setflag FLAG_GENESIS_HEURE_FIGEE
	setvar VAR_GENESIS_CERFVOLANT, CERFVOLANT_NUIT
	rejoindre LOCALID_MOULIN_BASILE, 7, 4, 1
	turnobject LOCALID_MOULIN_BASILE, DIR_WEST
	setobjectxy LOCALID_MOULIN_OREE, 5, 2
	setobjectxyperm LOCALID_MOULIN_OREE, 5, 2
	turnobject LOCALID_MOULIN_OREE, DIR_SOUTH
	rejoindre LOCALID_PLAYER, 2, 4, 1
	turnobject LOCALID_PLAYER, DIR_SOUTH
	delay 60
	fadescreenspeed FADE_FROM_BLACK, 4
	setflag FLAG_RECIT_RIRE
	dire Genesis_Texte_NuitRire
	closemessage
	delay 40
	showobjectat LOCALID_MOULIN_OREE, MAP_VALAURORE_MOULIN
	se_regarder LOCALID_MOULIN_OREE, LOCALID_PLAYER
	dire Genesis_Texte_OreeGrenier
	dire Genesis_Texte_NuitTropClaire
	closemessage
	scene SCENE_NOTE, 9
	releaseall
	end

Valaurore_Moulin_EventScript_BasileTuRegardes::
	dire Genesis_Texte_BasileTuRegardes
	return

Valaurore_Moulin_EventScript_ParlerDeVera::
	dire Genesis_Texte_BasileAlors
	choisir Genesis_Choix_ParlerDame, Genesis_Choix_NeRienDire
	goto_if_ne VAR_RESULT, 0, Valaurore_Moulin_EventScript_SeTaire
	setflag FLAG_RECIT_BASILE_SAIT
	dire Genesis_Texte_BasileElleVaBien
	closemessage
	delay 40
	dire Genesis_Texte_BasileLanterne
	closemessage
	rejoindre LOCALID_MOULIN_BASILE, 3, 6
	fadescreen FADE_TO_BLACK
	playse SE_DOOR
	delay 60
	playse SE_DOOR
	rejoindre LOCALID_MOULIN_BASILE, 7, 4, 1
	turnobject LOCALID_MOULIN_BASILE, DIR_WEST
	fadescreen FADE_FROM_BLACK
	dire Genesis_Texte_BasilePeurDuNoir
	return

Valaurore_Moulin_EventScript_SeTaire::
	setflag FLAG_RECIT_BASILE_TU
	dire Genesis_Texte_BasileTuTeTais
	return

Valaurore_Moulin_EventScript_Neree::
	dire Genesis_Texte_BasileNeree
	return

Valaurore_Moulin_EventScript_Joli::
	dire Genesis_Texte_BasileFaux
	return

@ --- Le lendemain ---------------------------------------------------------------------------------
Valaurore_Moulin_EventScript_Matin::
	lockall
	setvar VAR_GENESIS_CERFVOLANT, CERFVOLANT_MATIN
	delay 30
	se_regarder LOCALID_MOULIN_BASILE, LOCALID_PLAYER
	dire Genesis_Texte_BasileMatin
	dire Genesis_Texte_EquipeReposee
	dire Genesis_Texte_BasileOreePartie
	closemessage
	releaseall
	end

Valaurore_Moulin_EventScript_Table::
	goto_if_lt VAR_GENESIS_CERFVOLANT, CERFVOLANT_FINI, Genesis_EventScript_Fin
	goto_if_unset FLAG_CACHE_BASILE_MOULIN, Genesis_EventScript_Fin
	msgbox Genesis_Texte_MoulinVide, MSGBOX_SIGN
	end
