CretesEole_MapScripts::
	map_script MAP_SCRIPT_ON_TRANSITION, CretesEole_OnTransition
	.byte 0

CretesEole_OnTransition:
	setflag FLAG_CACHE_CORNEBRE
	call_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_VOLE, CretesEole_EventScript_CornebreLa
	clearflag FLAG_CACHE_OREE_CRETES
	goto_if_lt VAR_GENESIS_CERFVOLANT, CERFVOLANT_RENDU, Genesis_EventScript_Fin
	setflag FLAG_CACHE_OREE_CRETES
	goto_if_lt VAR_GENESIS_CERFVOLANT, CERFVOLANT_MATIN, Genesis_EventScript_Fin
	gettimeofday
	goto_if_ge VAR_0x8000, TIME_EVENING, Genesis_EventScript_Fin
	clearflag FLAG_CACHE_OREE_CRETES
	end

CretesEole_EventScript_CornebreLa::
	clearflag FLAG_CACHE_CORNEBRE
	return

@ --- I-3 : la fille au cerf-volant ----------------------------------------------------
CretesEole_EventScript_OreeVoitVenir::
	lockall
	scene SCENE_BANDES, 1
	delay 20
	dire Genesis_Texte_OreeUn
	closemessage
	delay 20
	rejoindre LOCALID_PLAYER, 35, 13
	delay 16
	turnobject LOCALID_PLAYER, DIR_NORTH
	delay 40
	turnobject LOCALID_CRETES_OREE, DIR_SOUTH
	delay 30
	dire Genesis_Texte_OreeCompte
	closemessage
	playmoncry SPECIES_MURKROW, CRY_MODE_ENCOUNTER
	clearflag FLAG_CACHE_CORNEBRE
	addobject LOCALID_CRETES_CORNEBRE
	applymovement LOCALID_CRETES_CORNEBRE, CretesEole_Movement_CornebreFond
	waitmovement 0
	playse SE_M_WING_ATTACK
	setvar VAR_GENESIS_CERFVOLANT, CERFVOLANT_VOLE
	applymovement LOCALID_CRETES_OREE, CretesEole_Movement_OreeSursaute
	applymovement LOCALID_CRETES_CORNEBRE, CretesEole_Movement_CornebreRepart
	waitmovement 0
	waitmoncry
	dire Genesis_Texte_OreeBobine
	se_regarder LOCALID_CRETES_OREE, LOCALID_PLAYER
	dire Genesis_Texte_OreeDemande
	closemessage
	scene SCENE_BANDES, 0
	releaseall
	end

CretesEole_Movement_CornebreFond:
	walk_faster_down
	walk_faster_down
	walk_faster_down
	walk_faster_down
	walk_faster_down
	walk_faster_left
	step_end

CretesEole_Movement_CornebreRepart:
	delay_8
	walk_fast_right
	walk_fast_up
	walk_fast_up
	walk_fast_up
	walk_fast_up
	walk_fast_up
	face_down
	step_end

CretesEole_Movement_OreeSursaute:
	face_right
	jump_in_place_right
	walk_in_place_faster_up
	step_end

CretesEole_EventScript_Oree::
	lock
	faceplayer
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_RIEN, CretesEole_EventScript_OreeVoitVenir
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_VOLE, CretesEole_EventScript_OreeRappel
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_REPRIS, CretesEole_EventScript_OreeRendu
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_RENDU, CretesEole_EventScript_OreeInviteRappel
	special Genesis_JoursDuCerfVolant
	dire Genesis_Texte_OreeJours
	closemessage
	turnobject LOCALID_CRETES_OREE, DIR_NORTH
	release
	end

CretesEole_EventScript_OreeRappel::
	dire Genesis_Texte_OreeRappel
	release
	end

CretesEole_EventScript_OreeInviteRappel::
	dire Genesis_Texte_OreeInviteRappel
	release
	end

CretesEole_EventScript_OreeRendu::
	lockall
	scene SCENE_BANDES, 1
	setvar VAR_GENESIS_CERFVOLANT, CERFVOLANT_RENDU
	dire Genesis_Texte_OreeRendu
	choisir Genesis_Choix_Oui, Genesis_Choix_CaDepend
	call_if_ne VAR_RESULT, 0, CretesEole_EventScript_OreeHonnete
	dire Genesis_Texte_OreePrenom
	dire Genesis_Texte_OreeInvite
	closemessage
	scene SCENE_BANDES, 0
	scene SCENE_NOTE, 6
	turnobject LOCALID_CRETES_OREE, DIR_NORTH
	releaseall
	end

CretesEole_EventScript_OreeHonnete::
	dire Genesis_Texte_OreeHonnete
	return

@ --- Le Cornèbre qui a pris la bobine ---------------------------------------------------
CretesEole_EventScript_Cornebre::
	lock
	faceplayer
	waitse
	playmoncry SPECIES_MURKROW, CRY_MODE_ENCOUNTER
	dire Genesis_Texte_Cornebre
	waitmoncry
	closemessage
	setwildbattle SPECIES_MURKROW, 9
	setvar VAR_0x8004, SPECIES_MURKROW
	setvar VAR_0x8005, 9
	special Genesis_PreparerCombat
	setflag FLAG_SYS_CTRL_OBJ_DELETE
	dowildbattle
	clearflag FLAG_SYS_CTRL_OBJ_DELETE
	specialvar VAR_RESULT, GetBattleOutcome
	goto_if_eq VAR_RESULT, B_OUTCOME_WON, CretesEole_EventScript_BobineReprise
	goto_if_eq VAR_RESULT, B_OUTCOME_CAUGHT, CretesEole_EventScript_CornebrePris
	dire Genesis_Texte_CornebreFuite
	release
	end

CretesEole_EventScript_CornebrePris::
	setflag FLAG_RECIT_CORNEBRE_PRIS
CretesEole_EventScript_BobineReprise::
	setflag FLAG_CACHE_CORNEBRE
	removeobject LOCALID_CRETES_CORNEBRE
	setvar VAR_GENESIS_CERFVOLANT, CERFVOLANT_REPRIS
	playse SE_LEDGE
	delay 30
	dire Genesis_Texte_BobineReprise
	release
	end

@ --- Les gens des Crêtes --------------------------------------------------------------------
CretesEole_EventScript_Berger::
	lock
	faceplayer
	goto_if_set FLAG_RECIT_MANGRIFF, CretesEole_EventScript_BergerDecide
	setflag FLAG_RECIT_MANGRIFF
	dire Genesis_Texte_Berger
	release
	end

CretesEole_EventScript_BergerDecide::
	dire Genesis_Texte_BergerDecide
	defi TRAINER_VALLEE_SYLVERE, Genesis_Texte_DefiSylvere, Genesis_Texte_PerduSylvere, Genesis_Texte_ApresSylvere
	release
	end

CretesEole_EventScript_MangriffSeviper::
	msgbox Genesis_Texte_MangriffSeviper, MSGBOX_SIGN
	end

CretesEole_EventScript_Institutrice::
	setflag FLAG_RECIT_PIERRES
	msgbox Genesis_Texte_Institutrice, MSGBOX_NPC
	end

CretesEole_EventScript_PierreDressee::
	msgbox Genesis_Texte_PierreDressee, MSGBOX_SIGN
	end

CretesEole_EventScript_Panneau::
	msgbox Genesis_Texte_PanneauCretes, MSGBOX_SIGN
	end

CretesEole_EventScript_ObjetPierreSoleil::
	finditem ITEM_SUN_STONE
	end

CretesEole_EventScript_ObjetSuperBall::
	finditem ITEM_GREAT_BALL
	end
