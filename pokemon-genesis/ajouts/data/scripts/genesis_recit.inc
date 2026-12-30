@ =====================================================================
@ Le récit « Le Vœu d'oubli » : scènes qui peuvent survenir n'importe où
@ (scènes liées à un lieu : scripts.inc de la carte)
@ =====================================================================

Genesis_EventScript_Fin::
	end

@ Un indice sur un absent entre dans le Carnet
Genesis_EventScript_IndiceNouveau::
	scene SCENE_NOTE, 12
	return

@ --- Partie commencée avant l'arrivée du récit : le Carnet rattrape le joueur
Genesis_EventScript_CarnetTrouve::
	lockall
	setvar VAR_GENESIS_PROLOGUE, PROLOGUE_FINI
	setflag FLAG_GENESIS_CARNET
	playse SE_PIN
	applymovement LOCALID_PLAYER, Common_Movement_ExclamationMark
	waitmovement 0
	dire Genesis_Texte_CarnetTrouve
	scene SCENE_NOTE, 1
	closemessage
	releaseall
	end

@ --- Une vague d'oubli à chaque Badge ----------------------------------------
Genesis_EventScript_Vague::
	lockall
	copyvar VAR_0x8009, VAR_GENESIS_VAGUES
	specialvar VAR_0x800A, Genesis_NombreBadges
	copyvar VAR_GENESIS_VAGUES, VAR_0x800A
	fadeoutbgm 0
	scene SCENE_VAGUE, VAR_0x800A
	compagnon
	copyvar VAR_0x800B, VAR_RESULT
	delay 200
	goto_if_eq VAR_0x8009, 0, Genesis_EventScript_VaguePremiere
	goto_if_eq VAR_0x800A, 2, Genesis_EventScript_VagueDeux
	goto_if_eq VAR_0x800A, 3, Genesis_EventScript_VagueTrois
	goto_if_eq VAR_0x800A, 4, Genesis_EventScript_VagueQuatre
	goto_if_ge VAR_0x800A, 8, Genesis_EventScript_VagueHuit
	dire Genesis_Texte_Vague2
	goto Genesis_EventScript_VagueFin

Genesis_EventScript_VaguePremiere::
	dire Genesis_Texte_Vague1
	goto_if_eq VAR_0x800B, FALSE, Genesis_EventScript_VagueFin
	dire Genesis_Texte_Vague1Compagnon
	goto Genesis_EventScript_VagueFin

Genesis_EventScript_VagueDeux::
	dire Genesis_Texte_Vague2
	goto_if_eq VAR_0x800B, FALSE, Genesis_EventScript_VagueFin
	dire Genesis_Texte_Vague2Compagnon
	goto Genesis_EventScript_VagueFin

Genesis_EventScript_VagueTrois::
	dire Genesis_Texte_Vague3
	goto Genesis_EventScript_VagueFin

Genesis_EventScript_VagueQuatre::
	dire Genesis_Texte_Vague4
	goto Genesis_EventScript_VagueFin

Genesis_EventScript_VagueHuit::
	dire Genesis_Texte_Vague8
Genesis_EventScript_VagueFin::
	closemessage
	fadeinbgm 1
	scene SCENE_NOTE, 2
	releaseall
	end

@ --- « Il n'y a rien, à l'est » : le rival a oublié la vallée --------------------
Genesis_EventScript_AppelRival::
	lockall
	setflag FLAG_RECIT_APPEL_RIVAL
	pokenavcall Genesis_Texte_AppelRival
	waitmessage
	delay 30
	call_if_lt VAR_GENESIS_ACTE, 2, Genesis_EventScript_ActeDeux
	scene SCENE_NOTE, 3
	releaseall
	end

Genesis_EventScript_ActeDeux::
	setvar VAR_GENESIS_ACTE, 2
	scene SCENE_CARTON, 2
	delay 60
	return

@ --- La phrase des Champions : la CS vient d'être remise ----------------------------
Genesis_EventScript_BerceuseRoxanne::
	dire Genesis_Texte_BerceuseRoxanne
	return

Genesis_EventScript_BerceuseBastien::
	dire Genesis_Texte_BerceuseBastien
	return

Genesis_EventScript_BerceuseVoltere::
	dire Genesis_Texte_BerceuseVoltere
	return

Genesis_EventScript_BerceuseAdriane::
	dire Genesis_Texte_BerceuseAdriane
	return

Genesis_EventScript_BerceuseNorman::
	dire Genesis_Texte_BerceuseNorman
	return

Genesis_EventScript_BerceuseAlizee::
	dire Genesis_Texte_BerceuseAlizee
	return

Genesis_EventScript_BerceuseLevyTatia::
	dire Genesis_Texte_BerceuseLevyTatia
	return

Genesis_EventScript_BerceuseJuan::
	dire Genesis_Texte_BerceuseJuan
	return

@ --- Bourg-en-Vol : la dame au bord du sentier (prologue) -----------------------------
@ Présence : elle attend dès que le joueur a son Pokédex, et repart après la rencontre
LittlerootTown_EventScript_PreparerVera::
	setflag FLAG_CACHE_VERA_BOURG
	goto_if_lt VAR_LITTLEROOT_TOWN_STATE, 4, Common_EventScript_NopReturn
	clearflag FLAG_HIDE_LITTLEROOT_TOWN_FAT_MAN
	call_if_eq VAR_GENESIS_PROLOGUE, PROLOGUE_RIEN, LittlerootTown_EventScript_VeraAttend
	goto_if_ne VAR_GENESIS_PROLOGUE, PROLOGUE_VERA_ATTEND, Common_EventScript_NopReturn
	clearflag FLAG_CACHE_VERA_BOURG
	return

LittlerootTown_EventScript_VeraAttend::
	setvar VAR_GENESIS_PROLOGUE, PROLOGUE_VERA_ATTEND
	return

LittlerootTown_EventScript_Vera::
	lockall
	scene SCENE_BANDES, 1
	rejoindre LOCALID_PLAYER, 12, 12
	delay 20
	se_regarder LOCALID_BOURG_VERA, LOCALID_PLAYER
	delay 20
	dire Genesis_Texte_Vera1Bonjour
	closemessage
	turnobject LOCALID_BOURG_VERA, DIR_EAST
	turnobject LOCALID_PLAYER, DIR_EAST
	scene SCENE_CAMERA, 1
	special SpawnCameraObject
	applymovement LOCALID_CAMERA, LittlerootTown_Movement_RegardVersLEst
	waitmovement 0
	delay 30
	dire Genesis_Texte_Vera1CerfVolant
	compagnon
	call_if_eq VAR_RESULT, TRUE, LittlerootTown_EventScript_VeraCompagnon
	closemessage
	scene SCENE_CAMERA, 0
	applymovement LOCALID_CAMERA, LittlerootTown_Movement_RegardRevient
	waitmovement 0
	special RemoveCameraObject
	se_regarder LOCALID_BOURG_VERA, LOCALID_PLAYER
	dire Genesis_Texte_Vera1Carnet
	playfanfare MUS_OBTAIN_ITEM
	message Genesis_Texte_RecoitCarnet
	waitfanfare
	setflag FLAG_GENESIS_CARNET
	dire Genesis_Texte_Vera1Ecris
	choisir Genesis_Choix_QuiEtesVous, Genesis_Choix_QueRegardezVous, Genesis_Choix_PourquoiMoi
	copyvar VAR_0x8009, VAR_RESULT
	call_if_eq VAR_0x8009, 0, LittlerootTown_EventScript_VeraQui
	call_if_eq VAR_0x8009, 1, LittlerootTown_EventScript_VeraQuoi
	call_if_eq VAR_0x8009, 2, LittlerootTown_EventScript_VeraPourquoi
	closemessage
	copyvar VAR_0x8004, VAR_0x8009
	addvar VAR_0x8004, 1
	special Genesis_NoterQuestion
	fadescreen FADE_TO_BLACK
	setflag FLAG_CACHE_VERA_BOURG
	removeobject LOCALID_BOURG_VERA
	removeobject LOCALID_BOURG_QUEULORIOR
	turnobject LOCALID_PLAYER, DIR_SOUTH
	setvar VAR_GENESIS_PROLOGUE, PROLOGUE_FINI
	setvar VAR_GENESIS_VERA, 1
	delay 40
	fadescreen FADE_FROM_BLACK
	dire Genesis_Texte_Vera1Partie
	closemessage
	scene SCENE_BANDES, 0
	scene SCENE_NOTE, 1
	releaseall
	end

LittlerootTown_EventScript_VeraCompagnon::
	dire Genesis_Texte_Vera1Compagnon
	return

LittlerootTown_EventScript_VeraQui::
	dire Genesis_Texte_Vera1Qui
	return

LittlerootTown_EventScript_VeraQuoi::
	turnobject LOCALID_BOURG_VERA, DIR_EAST
	dire Genesis_Texte_Vera1Quoi
	return

LittlerootTown_EventScript_VeraPourquoi::
	dire Genesis_Texte_Vera1Pourquoi
	return

LittlerootTown_Movement_RegardVersLEst:
	walk_right
	walk_right
	walk_right
	walk_right
	walk_right
	step_end

LittlerootTown_Movement_RegardRevient:
	walk_fast_left
	walk_fast_left
	walk_fast_left
	walk_fast_left
	walk_fast_left
	step_end

LittlerootTown_EventScript_DessinPoussiere::
	goto_if_ne VAR_GENESIS_VERA, 0, LittlerootTown_EventScript_DessinVu
	end

LittlerootTown_EventScript_DessinVu::
	msgbox Genesis_Texte_DessinPoussiere, MSGBOX_SIGN
	end

@ Ce que l'on dit de l'est, une fois la dame partie
LittlerootTown_EventScript_MonsieurRecit::
	msgbox Genesis_Texte_BourgMonsieur, MSGBOX_NPC
	end

LittlerootTown_EventScript_GarconRecit::
	goto_if_ge VAR_GENESIS_ACTE, 1, LittlerootTown_EventScript_GarconRecitApres
	msgbox Genesis_Texte_BourgGarcon, MSGBOX_NPC
	end

LittlerootTown_EventScript_GarconRecitApres::
	msgbox Genesis_Texte_BourgGarconApres, MSGBOX_NPC
	end

LittlerootTown_EventScript_PetiteRecit::
	msgbox Genesis_Texte_BourgPetite, MSGBOX_NPC
	end

@ Avant le Pokédex, l'est attendra
LittlerootTown_EventScript_SansPokemonEst::
	lockall
	goto_if_set FLAG_SYS_POKEDEX_GET, LittlerootTown_EventScript_EstLibre
	call_if_unset FLAG_SYS_POKEMON_GET, LittlerootTown_EventScript_EstSansPokemon
	call_if_set FLAG_SYS_POKEMON_GET, LittlerootTown_EventScript_EstSekoDabord
	closemessage
	applymovement LOCALID_PLAYER, LittlerootTown_Movement_ReculerOuest
	waitmovement 0
LittlerootTown_EventScript_EstLibre::
	releaseall
	end

LittlerootTown_EventScript_EstSansPokemon::
	dire Genesis_Texte_SansPokemonEst
	return

LittlerootTown_EventScript_EstSekoDabord::
	dire Genesis_Texte_SekoDabordEst
	return

LittlerootTown_Movement_ReculerOuest:
	walk_left
	step_end
