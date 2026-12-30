
@ =====================================================================
@ Acte II, « Les trous dans la page » : toutes les pistes se suivent dans n'importe quel ordre
@ =====================================================================

@ --- Véra, assise dans un Centre Pokémon -----------------------------------------
Genesis_EventScript_VeraCentre::
	lockall
	special Genesis_PlaceVera
	call_if_eq VAR_GENESIS_VERA, 0, Genesis_EventScript_VeraJamaisVue
	scene SCENE_BANDES, 1
	rejoindre LOCALID_PLAYER, VAR_0x800A, VAR_0x800B
	se_regarder VAR_0x8009, LOCALID_PLAYER
	delay 16
	goto_if_ge VAR_GENESIS_VERA, 2, Genesis_EventScript_VeraTrois
	dire Genesis_Texte_Vera2Bonjour
	dire Genesis_Texte_Vera2Trou
	dire Genesis_Texte_Vera2Question
	choisir Genesis_Choix_VotreFille, Genesis_Choix_QuiSontCopistes, Genesis_Choix_QuiFaitTrous
	copyvar VAR_0x8008, VAR_RESULT
	call_if_eq VAR_0x8008, 0, Genesis_EventScript_Vera2Fille
	call_if_eq VAR_0x8008, 1, Genesis_EventScript_Vera2Copistes
	call_if_eq VAR_0x8008, 2, Genesis_EventScript_Vera2Trous
	call Genesis_EventScript_NoterReponse
	dire Genesis_Texte_Vera2Fin
	setvar VAR_GENESIS_VERA, 2
	goto Genesis_EventScript_VeraPart

Genesis_EventScript_VeraJamaisVue::
	setvar VAR_GENESIS_VERA, 1
	return

Genesis_EventScript_NoterReponse::
	copyvar VAR_0x8004, VAR_0x8008
	addvar VAR_0x8004, 1
	special Genesis_NoterQuestion
	return

Genesis_EventScript_Vera2Fille::
	dire Genesis_Texte_Vera2Fille
	return

Genesis_EventScript_Vera2Copistes::
	dire Genesis_Texte_Vera2Copistes
	return

Genesis_EventScript_Vera2Trous::
	dire Genesis_Texte_Vera2Trous
	return

Genesis_EventScript_VeraTrois::
	dire Genesis_Texte_Vera3Bonjour
	dire Genesis_Texte_Vera3Demande
	choisir Genesis_Choix_JIraiAuBout, Genesis_Choix_JeVaisYPenser
	call_if_eq VAR_RESULT, 0, Genesis_EventScript_Vera3Bout
	call_if_unset FLAG_RECIT_VERA_BOUT, Genesis_EventScript_Vera3Penser
	dire Genesis_Texte_Vera3Question
	choisir Genesis_Choix_PourquoiPasRentrer, Genesis_Choix_QueVoulezVous, Genesis_Choix_PeurDeMoi
	copyvar VAR_0x8008, VAR_RESULT
	call_if_eq VAR_0x8008, 0, Genesis_EventScript_Vera3Rentrer
	call_if_eq VAR_0x8008, 1, Genesis_EventScript_Vera3Voulez
	call_if_eq VAR_0x8008, 2, Genesis_EventScript_Vera3Peur
	call Genesis_EventScript_NoterReponse
	setvar VAR_GENESIS_VERA, 3
	goto Genesis_EventScript_VeraPart

Genesis_EventScript_Vera3Bout::
	setflag FLAG_RECIT_VERA_BOUT
	dire Genesis_Texte_Vera3Bout
	return

Genesis_EventScript_Vera3Penser::
	dire Genesis_Texte_Vera3Penser
	return

Genesis_EventScript_Vera3Rentrer::
	dire Genesis_Texte_Vera3Rentrer
	compagnon
	goto_if_eq VAR_RESULT, FALSE, Common_EventScript_NopReturn
	dire Genesis_Texte_Vera3Compagnon
	return

Genesis_EventScript_Vera3Voulez::
	dire Genesis_Texte_Vera3Voulez
	return

Genesis_EventScript_Vera3Peur::
	dire Genesis_Texte_Vera3Peur
	return

Genesis_EventScript_VeraPart::
	closemessage
	fadescreen FADE_TO_BLACK
	setflag FLAG_CACHE_VERA_CENTRE
	removeobject VAR_0x8009
	delay 40
	fadescreen FADE_FROM_BLACK
	dire Genesis_Texte_VeraPartie
	closemessage
	scene SCENE_BANDES, 0
	scene SCENE_NOTE, 15
	releaseall
	end

@ --- Clémenti-Ville : on rend son nom à un panneau ---------------------------------
Genesis_EventScript_Copistes::
	lockall
	scene SCENE_BANDES, 1
	rejoindre LOCALID_PLAYER, 17, 19
	turnobject LOCALID_PLAYER, DIR_NORTH
	dire Genesis_Texte_CopistesPanneau
	se_regarder LOCALID_CLEMENTI_COPISTE, LOCALID_PLAYER
	dire Genesis_Texte_CopisteAccent
	se_regarder LOCALID_CLEMENTI_FUSAIN, LOCALID_PLAYER
	dire Genesis_Texte_FusainPas
	se_regarder LOCALID_CLEMENTI_LAVIS, LOCALID_PLAYER
	applymovement LOCALID_CLEMENTI_LAVIS, Common_Movement_ExclamationMark
	waitmovement 0
	dire Genesis_Texte_LavisBadge
	choisir Genesis_Choix_ExpliqueToi, Genesis_Choix_JeNeSavaisPas
	call_if_eq VAR_RESULT, 0, Genesis_EventScript_LavisExplique
	call_if_eq VAR_RESULT, 1, Genesis_EventScript_LavisSavais
	dire Genesis_Texte_LavisPardon
	closemessage
	scene SCENE_BANDES, 0
	setvar VAR_0x8004, LOCALID_CLEMENTI_LAVIS
	special Genesis_Adversaire
	trainerbattle_no_intro TRAINER_VALLEE_LAVIS, Genesis_Texte_LavisPerdu
	scene SCENE_BANDES, 1
	turnobject LOCALID_PLAYER, DIR_NORTH
	se_regarder LOCALID_CLEMENTI_LAVIS, LOCALID_PLAYER
	dire Genesis_Texte_LavisCollier
	dire Genesis_Texte_FusainOrdre
	setvar VAR_GENESIS_LAVIS, LAVIS_CROISEE
	closemessage
	fadescreen FADE_TO_BLACK
	setflag FLAG_CACHE_COPISTES
	removeobject LOCALID_CLEMENTI_COPISTE
	removeobject LOCALID_CLEMENTI_FUSAIN
	removeobject LOCALID_CLEMENTI_LAVIS
	delay 30
	fadescreen FADE_FROM_BLACK
	dire Genesis_Texte_CopistesPartis
	closemessage
	scene SCENE_BANDES, 0
	scene SCENE_NOTE, 15
	releaseall
	end

Genesis_EventScript_LavisExplique::
	dire Genesis_Texte_LavisExplique
	setvar VAR_RESULT, 2
	return

Genesis_EventScript_LavisSavais::
	dire Genesis_Texte_LavisSavais
	return

@ --- Rosyères : la clé qui n'ouvre rien ---------------------------------------------
Genesis_EventScript_LavisRosyeres::
	lock
	faceplayer
	dire Genesis_Texte_LavisCle
	goto_if_unset FLAG_INDICE_LISON, Genesis_EventScript_LavisSansPorte
	choisir Genesis_Choix_ConnaisSerrure, Genesis_Choix_BonneChance
	goto_if_ne VAR_RESULT, 0, Genesis_EventScript_LavisSansPorte
	dire Genesis_Texte_LavisOu
	dire Genesis_Texte_LavisSerrure
	dire Genesis_Texte_LavisPeur
	choisir Genesis_Choix_OnYVaEnsemble, Genesis_Choix_QuandTuVoudras
	goto_if_eq VAR_RESULT, 0, Genesis_EventScript_LavisRamener
	dire Genesis_Texte_LavisMerci
	setvar VAR_GENESIS_LAVIS, LAVIS_ATTEND
	setvar VAR_0x8008, 1
	special Genesis_ReconnaitreAbsent
	closemessage
	fadescreen FADE_TO_BLACK
	setflag FLAG_CACHE_LAVIS_ROSYERES
	removeobject LOCALID_ROSYERES_LAVIS
	delay 30
	fadescreen FADE_FROM_BLACK
	scene SCENE_NOTE, 13
	release
	end

Genesis_EventScript_LavisSansPorte::
	dire Genesis_Texte_LavisSansPorte
	release
	end

Genesis_EventScript_LavisRamener::
	dire Genesis_Texte_LavisDaccord
	closemessage
	setvar VAR_GENESIS_LAVIS, LAVIS_EN_CHEMIN
	warpdoor MAP_VALAURORE_MAISON1, 4, 6
	waitstate
	release
	end

Genesis_EventScript_LavisPorte::
	lockall
	scene SCENE_BANDES, 1
	turnobject LOCALID_PLAYER, DIR_NORTH
	playse SE_CLICK
	delay 30
	playse SE_PIN
	dire Genesis_Texte_LavisTourne
	rejoindre LOCALID_MAISON1_HERBORISTE, 4, 5
	se_regarder LOCALID_MAISON1_HERBORISTE, LOCALID_MAISON1_LAVIS
	dire Genesis_Texte_LavisEssuie
	dire Genesis_Texte_LavisMadame
	dire Genesis_Texte_LavisCommence
	se_regarder LOCALID_MAISON1_LAVIS, LOCALID_PLAYER
	dire Genesis_Texte_LavisElleTourne
	setvar VAR_GENESIS_LAVIS, LAVIS_RENTREE
	setvar VAR_0x8008, 1
	special Genesis_ReconnaitreAbsent
	closemessage
	scene SCENE_BANDES, 0
	scene SCENE_NOTE, 13
	releaseall
	end

Genesis_EventScript_LavisMaison::
	lock
	faceplayer
	dire Genesis_Texte_LavisChezElle
	release
	end

Genesis_EventScript_HerboristeActeDeux::
	goto_if_eq VAR_GENESIS_LAVIS, LAVIS_ATTEND, Genesis_EventScript_HerboristeAttend
	dire Genesis_Texte_HerboristeRentree
	release
	end

Genesis_EventScript_HerboristeAttend::
	dire Genesis_Texte_HerboristeDeja
	dire Genesis_Texte_HerboristeSilence
	release
	end

@ --- Ce que savent les autres ---------------------------------------------------------
Genesis_EventScript_SekoSac::
	goto_if_unset FLAG_RECIT_SAC_SEKO, Common_EventScript_NopReturn
	goto_if_set FLAG_RECIT_SEKO_LU, Common_EventScript_NopReturn
	dire Genesis_Texte_SekoSacBonjour
	dire Genesis_Texte_SekoSacLit
	dire Genesis_Texte_SekoSacEcriture
	setflag FLAG_RECIT_SEKO_LU
	scene SCENE_NOTE, 15
	release
	end

Genesis_EventScript_NormanCahier::
	goto_if_lt VAR_GENESIS_VAGUES, 2, Common_EventScript_NopReturn
	dire Genesis_Texte_NormanCahier1
	dire Genesis_Texte_NormanCahier2
	choisir Genesis_Choix_LesGensOublient, Genesis_Choix_CausedeMoi
	goto_if_eq VAR_RESULT, 1, Genesis_EventScript_NormanCause
	dire Genesis_Texte_NormanAilleurs
	goto Genesis_EventScript_NormanCahierFin

Genesis_EventScript_NormanCause::
	dire Genesis_Texte_NormanCause
Genesis_EventScript_NormanCahierFin::
	dire Genesis_Texte_NormanCahier3
	setflag FLAG_RECIT_CAHIER
	scene SCENE_NOTE, 15
	release
	end

Genesis_EventScript_Institut::
	lock
	faceplayer
	goto_if_set FLAG_RECIT_INSTITUT, Genesis_EventScript_InstitutApres
	dire Genesis_Texte_InstitutCadrans
	goto_if_eq VAR_GENESIS_VAGUES, 0, Genesis_EventScript_InstitutFin
	choisir Genesis_Choix_QuelsJours, Genesis_Choix_QuyATIl
	goto_if_eq VAR_RESULT, 1, Genesis_EventScript_InstitutLigue
	dire Genesis_Texte_InstitutDates
	goto Genesis_EventScript_InstitutVu

Genesis_EventScript_InstitutLigue::
	dire Genesis_Texte_InstitutLigue
Genesis_EventScript_InstitutVu::
	setflag FLAG_RECIT_INSTITUT
	scene SCENE_NOTE, 15
Genesis_EventScript_InstitutApres::
	dire Genesis_Texte_InstitutDirecteur
Genesis_EventScript_InstitutFin::
	release
	end

Genesis_EventScript_PhiloActeDeux::
	call_if_set FLAG_RECIT_CAHIER, Genesis_EventScript_PhiloHuit
	goto_if_eq VAR_GENESIS_ABSENTS, 0, Common_EventScript_NopReturn
	dire Genesis_Texte_PhiloAssiette
	return

Genesis_EventScript_PhiloHuit::
	dire Genesis_Texte_PhiloHuit
	return

Genesis_EventScript_BasileActeDeux::
	goto_if_set FLAG_RECIT_BASILE_ALLER, Common_EventScript_NopReturn
	dire Genesis_Texte_BasileAller
	setflag FLAG_RECIT_BASILE_ALLER
	release
	end

@ --- Quatre récits de la même bataille ------------------------------------------------
Genesis_EventScript_VersionMeteore::
	version FLAG_VERSION_METEORE, Genesis_Texte_CopisteChut, Genesis_Texte_VersionMeteore

Genesis_EventScript_VersionEpave::
	version FLAG_VERSION_EPAVE, Genesis_Texte_CopisteEpave, Genesis_Texte_VersionEpave

Genesis_EventScript_VersionGranite::
	version FLAG_VERSION_GRANITE, Genesis_Texte_CopisteGranite, Genesis_Texte_VersionGranite

Genesis_EventScript_VersionPacifiville::
	version FLAG_VERSION_PACIFIVILLE, Genesis_Texte_ChanteusePacifiville, Genesis_Texte_VersionPacifiville

Genesis_EventScript_VersionNouvelle::
	specialvar VAR_RESULT, Genesis_VersionsLues
	call_if_eq VAR_RESULT, 4, Genesis_EventScript_VersionToutes
	scene SCENE_NOTE, 14
Genesis_EventScript_VersionLue::
	release
	end

Genesis_EventScript_VersionToutes::
	setflag FLAG_VERSION_TOUTES
	dire Genesis_Texte_VersionsQuatre
	return

@ --- Les absents ---------------------------------------------------------------------------
Genesis_EventScript_Anselme::
	absent 3, SPECIES_WINGULL, Genesis_Texte_Anselme, Genesis_Texte_AnselmePokemon, Genesis_Texte_AnselmeReconnu, Genesis_Texte_AnselmeApres, 1, Genesis_Choix_Mathurin, Genesis_Choix_Anselme, Genesis_Choix_Gaspard, Genesis_Choix_Theodule

Genesis_EventScript_Colette::
	absent 4, SPECIES_MUNCHLAX, Genesis_Texte_Colette, Genesis_Texte_ColettePokemon, Genesis_Texte_ColetteReconnue, Genesis_Texte_ColetteApres, 3, Genesis_Choix_Garance, Genesis_Choix_Blandine, Genesis_Choix_Ysoline, Genesis_Choix_Colette

Genesis_EventScript_Theodule::
	absent 5, SPECIES_PELIPPER, Genesis_Texte_Theodule, Genesis_Texte_TheodulePokemon, Genesis_Texte_TheoduleReconnu, Genesis_Texte_TheoduleApres, 0, Genesis_Choix_Theodule, Genesis_Choix_Hippolyte, Genesis_Choix_Anselme, Genesis_Choix_Gaspard

Genesis_EventScript_Ysoline::
	absent 6, SPECIES_COMBEE, Genesis_Texte_Ysoline, Genesis_Texte_YsolinePokemon, Genesis_Texte_YsolineReconnue, Genesis_Texte_YsolineApres, 2, Genesis_Choix_Colette, Genesis_Choix_Lison, Genesis_Choix_Ysoline, Genesis_Choix_Blandine

Genesis_EventScript_Gaspard::
	absent 7, SPECIES_WHISMUR, Genesis_Texte_Gaspard, Genesis_Texte_GaspardPokemon, Genesis_Texte_GaspardReconnu, Genesis_Texte_GaspardApres, 3, Genesis_Choix_Anselme, Genesis_Choix_Mathurin, Genesis_Choix_Theodule, Genesis_Choix_Gaspard

Genesis_EventScript_Blandine::
	absent 8, SPECIES_KRICKETUNE, Genesis_Texte_Blandine, Genesis_Texte_BlandinePokemon, Genesis_Texte_BlandineReconnue, Genesis_Texte_BlandineApres, 0, Genesis_Choix_Blandine, Genesis_Choix_Garance, Genesis_Choix_Colette, Genesis_Choix_Ysoline

Genesis_EventScript_Hippolyte::
	absent 9, SPECIES_HOPPIP, Genesis_Texte_Hippolyte, Genesis_Texte_HippolytePokemon, Genesis_Texte_HippolyteReconnu, Genesis_Texte_HippolyteApres, 2, Genesis_Choix_Gaspard, Genesis_Choix_Anselme, Genesis_Choix_Hippolyte, Genesis_Choix_Mathurin

Genesis_EventScript_Mathurin::
	absent 10, SPECIES_CHERUBI, Genesis_Texte_Mathurin, Genesis_Texte_MathurinPokemon, Genesis_Texte_MathurinReconnu, Genesis_Texte_MathurinApres, 1, Genesis_Choix_Theodule, Genesis_Choix_Mathurin, Genesis_Choix_Hippolyte, Genesis_Choix_Gaspard
