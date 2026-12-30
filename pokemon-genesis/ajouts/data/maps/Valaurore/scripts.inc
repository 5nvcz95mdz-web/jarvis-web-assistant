Valaurore_MapScripts::
	map_script MAP_SCRIPT_ON_TRANSITION, Valaurore_OnTransition
	.byte 0

@ Qui est là, à cette heure et à ce moment du récit
Valaurore_OnTransition:
	call Common_EventScript_SetupRivalGfxId
	setflag FLAG_CACHE_RIVAL_VALLEE
	call_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_MATIN, Valaurore_EventScript_RivalPresDuMoulin
	call_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_FINI, Valaurore_EventScript_RivalSurLaPlace
	clearflag FLAG_CACHE_VILLAGE_NUIT
	gettimeofday
	call_if_eq VAR_0x8000, TIME_NIGHT, Valaurore_EventScript_VillageDort
	setflag FLAG_CACHE_BASILE_CHAMP
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_RENDU, Genesis_EventScript_Fin
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_SOUPER, Genesis_EventScript_Fin
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_NUIT, Genesis_EventScript_Fin
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_REVEIL, Genesis_EventScript_Fin
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_MATIN, Genesis_EventScript_Fin
	gettimeofday
	goto_if_ge VAR_0x8000, TIME_EVENING, Genesis_EventScript_Fin
	clearflag FLAG_CACHE_BASILE_CHAMP
	end

@ La nuit, le village dort ; mais la première visite trouve toujours quelqu'un dehors
Valaurore_EventScript_VillageDort::
	goto_if_unset FLAG_RECIT_ARRIVEE, Common_EventScript_NopReturn
	setflag FLAG_CACHE_VILLAGE_NUIT
	return

Valaurore_EventScript_RivalPresDuMoulin::
	clearflag FLAG_CACHE_RIVAL_VALLEE
	setobjectxyperm LOCALID_VALAURORE_RIVAL, 42, 25
	return

Valaurore_EventScript_RivalSurLaPlace::
	goto_if_set FLAG_RECIT_APPEL_RIVAL, Common_EventScript_NopReturn
	clearflag FLAG_CACHE_RIVAL_VALLEE
	setobjectxyperm LOCALID_VALAURORE_RIVAL, 39, 12
	return

@ --- I-1 : personne n'est venu depuis près de quatre ans ------------------------
@ VAR_0x8004 : l'habitant qui a vu le joueur ; VAR_0x8005 : le joueur arrive de l'ouest
Valaurore_EventScript_Arrivee::
	lock @ attend que l'habitant ait fini son pas
	copyvar VAR_0x8008, VAR_0x8004
	copyvar VAR_0x8009, VAR_0x8005
	setflag FLAG_RECIT_ARRIVEE
	playse SE_PIN
	applymovement VAR_0x8008, Common_Movement_ExclamationMark
	waitmovement 0
	applymovement VAR_0x8008, Common_Movement_Delay48
	waitmovement 0
	se_regarder VAR_0x8008, LOCALID_PLAYER
	setspeaker SP_NAME_NONE
	call_if_eq VAR_0x8009, TRUE, Valaurore_EventScript_TemoinOuest
	call_if_eq VAR_0x8009, FALSE, Valaurore_EventScript_TemoinAutre
	closemessage
	applymovement VAR_0x8008, Valaurore_Movement_Appeler
	waitmovement 0
	dire Genesis_Texte_TemoinAppelle
	closemessage
	playse SE_PIN
	special Genesis_AutresSursautent
	delay 60
	se_regarder VAR_0x8008, LOCALID_PLAYER
	dire Genesis_Texte_TemoinVa
	closemessage
	call Valaurore_EventScript_ActeUn
	releaseall
	end

Valaurore_EventScript_TemoinOuest::
	dire Genesis_Texte_TemoinOuest
	return

Valaurore_EventScript_TemoinAutre::
	dire Genesis_Texte_TemoinAutre
	return

Valaurore_EventScript_ActeUn::
	goto_if_ge VAR_GENESIS_ACTE, 1, Common_EventScript_NopReturn
	setvar VAR_GENESIS_ACTE, 1
	scene SCENE_CARTON, 1
	scene SCENE_NOTE, 4
	delay 60
	return

Valaurore_Movement_Appeler:
	walk_in_place_faster_right
	jump_in_place_right
	delay_8
	jump_in_place_right
	delay_16
	step_end

@ --- I-2 : la nappe ------------------------------------------------------------------
Valaurore_EventScript_Philomene::
	lock
	faceplayer
	goto_if_unset FLAG_RECIT_NAPPE, Valaurore_EventScript_PhiloAccueil
	goto_if_ge VAR_GENESIS_ACTE, 2, Valaurore_EventScript_PhiloApresAppel
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_FINI, Valaurore_EventScript_PhiloApresRival
	goto_if_ge VAR_GENESIS_CERFVOLANT, CERFVOLANT_RENDU, Valaurore_EventScript_PhiloApresOree
	dire Genesis_Texte_PhiloRappel
	release
	end

Valaurore_EventScript_PhiloApresOree::
	dire Genesis_Texte_PhiloApresOree
	dire Genesis_Texte_PhiloAnselme
	indice FLAG_INDICE_ANSELME
	release
	end

Valaurore_EventScript_PhiloApresRival::
	dire Genesis_Texte_PhiloApresRival
	release
	end

Valaurore_EventScript_PhiloApresAppel::
	dire Genesis_Texte_PhiloApresAppel
	call Genesis_EventScript_PhiloActeDeux
	release
	end

Valaurore_EventScript_PhiloAccueil::
	lockall
	setflag FLAG_RECIT_ARRIVEE
	dire Genesis_Texte_PhiloAccueil
Valaurore_EventScript_PhiloMenu::
	choisir Genesis_Choix_RegarderNappe, Genesis_Choix_AllerChercher
	goto_if_eq VAR_RESULT, 0, Valaurore_EventScript_PhiloNappe
	dire Genesis_Texte_PhiloChercher
	choisir Genesis_Choix_RegarderNappe
Valaurore_EventScript_PhiloNappe::
	turnobject LOCALID_VALAURORE_PHILOMENE, DIR_WEST
	scene SCENE_IMAGE, 1
	dire Genesis_Texte_Nappe
	scene SCENE_IMAGE, 0
	se_regarder LOCALID_VALAURORE_PHILOMENE, LOCALID_PLAYER
	dire Genesis_Texte_PhiloAiguille
	dire Genesis_Texte_PhiloAilleurs
	choisir Genesis_Choix_GardeLeTien, Genesis_Choix_Silence
	copyvar VAR_0x8009, VAR_RESULT
	call_if_eq VAR_0x8009, 0, Valaurore_EventScript_PhiloVoila
	call_if_ne VAR_0x8009, 0, Valaurore_EventScript_PhiloCaViendra
	dire Genesis_Texte_PhiloVaVoir
	closemessage
	setflag FLAG_RECIT_NAPPE
	call Valaurore_EventScript_ActeUn
	scene SCENE_NOTE, 5
	releaseall
	end

Valaurore_EventScript_PhiloVoila::
	setflag FLAG_RECIT_GARDE_NOM
	dire Genesis_Texte_PhiloVoila
	return

Valaurore_EventScript_PhiloCaViendra::
	dire Genesis_Texte_PhiloCaViendra
	return

Valaurore_EventScript_Table::
	msgbox Genesis_Texte_Table, MSGBOX_SIGN
	end

Valaurore_EventScript_TableAiguille::
	msgbox Genesis_Texte_TableAiguille, MSGBOX_SIGN
	end

@ --- I-4 (fin) : la lumière du lac. VAR_0x8004 : de quel côté est l'eau -------------
Valaurore_EventScript_Lac::
	lockall
	copyvar VAR_0x8008, VAR_0x8004
	scene SCENE_BANDES, 1
	delay 20
	se_tourner LOCALID_PLAYER, VAR_0x8008
	fadeoutbgm 1
	delay 40
	dire Genesis_Texte_LacLumiere
	closemessage
	delay 60
	compagnon
	call_if_eq VAR_RESULT, TRUE, Valaurore_EventScript_LacCompagnon
	call_if_eq VAR_RESULT, FALSE, Valaurore_EventScript_LacSeul
	closemessage
	scene SCENE_LUEUR, 1
	delay 200
	dire Genesis_Texte_LacMoulin
	closemessage
	delay 60
	setflag FLAG_RECIT_LAC
	setvar VAR_GENESIS_CERFVOLANT, CERFVOLANT_REVEIL
	scene SCENE_LUEUR, 0
	fadescreenspeed FADE_TO_BLACK, 8
	scene SCENE_BANDES, 0
	special HealPlayerParty
	clearflag FLAG_GENESIS_HEURE_FIGEE
	regler_heure 8, 0
	fadeinbgm 0
	warpsilent MAP_VALAURORE_MOULIN, 4, 5
	waitstate
	releaseall
	end

Valaurore_EventScript_LacCompagnon::
	dire Genesis_Texte_LacCompagnon
	setvar VAR_RESULT, TRUE
	return

Valaurore_EventScript_LacSeul::
	dire Genesis_Texte_LacSeul
	return

@ --- I-5 : le rival découvre le village ----------------------------------------------
Valaurore_EventScript_RivalArrive::
	lockall
	delay 10
	playse SE_PIN
	applymovement LOCALID_VALAURORE_RIVAL, Common_Movement_ExclamationMark
	waitmovement 0
	call Valaurore_EventScript_RivalApproche
	se_regarder LOCALID_VALAURORE_RIVAL, LOCALID_PLAYER
	dire Genesis_Texte_RivalVillage
	choisir Genesis_Choix_RegarderSac, Genesis_Choix_LeRendre
	call_if_eq VAR_RESULT, 0, Valaurore_EventScript_RivalSac
	dire Genesis_Texte_RivalRapporter
	choisir Genesis_Choix_GardeLeTien, Genesis_Choix_PlusTard
	copyvar VAR_0x8009, VAR_RESULT
	call_if_eq VAR_0x8009, 0, Valaurore_EventScript_RivalDrole
	call_if_ne VAR_0x8009, 0, Valaurore_EventScript_RivalPlusTard
	closemessage
	specialvar VAR_RESULT, Genesis_NombreBadges
	addvar VAR_RESULT, 1
	copyvar VAR_GENESIS_RIVAL_VALLEE, VAR_RESULT
	setvar VAR_GENESIS_CERFVOLANT, CERFVOLANT_FINI
	rejoindre LOCALID_VALAURORE_RIVAL, 39, 17, 1
	copyobjectxytoperm LOCALID_VALAURORE_RIVAL
	scene SCENE_NOTE, 8
	releaseall
	end

@ Le rival accourt jusqu'à la case voisine du joueur
Valaurore_EventScript_RivalApproche::
	getplayerxy VAR_0x8009, VAR_0x800A
	subvar VAR_0x8009, 1
	rejoindre LOCALID_VALAURORE_RIVAL, VAR_0x8009, VAR_0x800A, 1
	return

Valaurore_EventScript_RivalSac::
	setflag FLAG_RECIT_SAC_SEKO
	dire Genesis_Texte_SacSeko
	dire Genesis_Texte_RivalQuatreFois
	return

Valaurore_EventScript_RivalDrole::
	dire Genesis_Texte_RivalDrole
	return

Valaurore_EventScript_RivalPlusTard::
	dire Genesis_Texte_RivalPlusTard
	return

Valaurore_EventScript_Rival::
	msgbox Genesis_Texte_RivalCerisiers, MSGBOX_NPC
	end

@ --- Les gens du village : chacun attend quelqu'un --------------------------------------
Valaurore_EventScript_Basile::
	lock
	faceplayer
	call_if_set FLAG_RECIT_CAHIER, Genesis_EventScript_BasileActeDeux
	goto_if_set FLAG_RECIT_BASILE_SAIT, Valaurore_EventScript_BasileLanterne
	goto_if_eq VAR_GENESIS_CERFVOLANT, CERFVOLANT_FINI, Valaurore_EventScript_BasileApres
	dire Genesis_Texte_BasileChampAvant
	release
	end

Valaurore_EventScript_BasileApres::
	dire Genesis_Texte_BasileChamp
	release
	end

Valaurore_EventScript_BasileLanterne::
	dire Genesis_Texte_BasileChampLanterne
	release
	end

Valaurore_EventScript_Fillette::
	parle Genesis_Texte_Fillette, FLAG_INDICE_MATHURIN
	release
	end

Valaurore_EventScript_Pecheur::
	parle Genesis_Texte_PecheurLac, FLAG_INDICE_COLETTE
	defi TRAINER_VALLEE_AMBROISE, Genesis_Texte_DefiAmbroise, Genesis_Texte_PerduAmbroise, Genesis_Texte_ApresAmbroise
	release
	end

Valaurore_EventScript_GardienPont::
	lock
	faceplayer
	goto_if_set FLAG_RECIT_NAPPE, Valaurore_EventScript_GardienPontApres
	dire Genesis_Texte_GardienPont
	indice FLAG_INDICE_GARANCE
	release
	end

Valaurore_EventScript_GardienPontApres::
	dire Genesis_Texte_GardienPont
	dire Genesis_Texte_GardienPontApres
	indice FLAG_INDICE_GARANCE
	release
	end

Valaurore_EventScript_Garcon::
	parle Genesis_Texte_GarconPlace, FLAG_INDICE_GASPARD
	release
	end

Valaurore_EventScript_Promeneuse::
	parle Genesis_Texte_Promeneuse, FLAG_INDICE_YSOLINE
	release
	end

Valaurore_EventScript_Puits::
	msgbox Genesis_Texte_Puits, MSGBOX_SIGN
	end

Valaurore_EventScript_PanneauVillage::
	msgbox Genesis_Texte_PanneauValaurore, MSGBOX_SIGN
	end

Valaurore_EventScript_ObjetIlot::
	finditem ITEM_MOON_STONE
	end
