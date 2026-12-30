@ =====================================================================
@ Pokémon Genesis : monde ouvert, fil de l'histoire et outils communs
@ =====================================================================

@ --- Nouvelle partie : l'aventure commence devant la maison ----------
EventScript_GenesisNouvellePartie::
	checkplayergender
	call_if_eq VAR_RESULT, MALE, Genesis_EventScript_MaisonGarcon
	call_if_eq VAR_RESULT, FEMALE, Genesis_EventScript_MaisonFille
	setflag FLAG_HIDE_LITTLEROOT_TOWN_BRENDANS_HOUSE_TRUCK
	setflag FLAG_HIDE_LITTLEROOT_TOWN_MAYS_HOUSE_TRUCK
	setflag FLAG_HIDE_LITTLEROOT_TOWN_PLAYERS_HOUSE_VIGOROTH_1
	setflag FLAG_HIDE_LITTLEROOT_TOWN_PLAYERS_HOUSE_VIGOROTH_2
	clearflag FLAG_HIDE_LITTLEROOT_TOWN_MOM_OUTSIDE
	setflag FLAG_HIDE_MAP_NAME_POPUP
	setflag FLAG_SET_WALL_CLOCK
	setvar VAR_LITTLEROOT_TOWN_STATE, 1
	setvar VAR_LITTLEROOT_RIVAL_STATE, 4
	setflag FLAG_RIVAL_LEFT_FOR_ROUTE103
	setvar VAR_OLDALE_TOWN_STATE, 1
	setvar VAR_OLDALE_RIVAL_STATE, 2
	@ Passages libres : plus personne ne barre les routes de Hoenn
	setflag FLAG_HIDE_ROUTE_110_TEAM_AQUA
	setflag FLAG_HIDE_ROUTE_112_TEAM_MAGMA
	@ Épisodes de l'histoire : ils n'apparaissent que lorsque leur tour est venu
	setflag FLAG_HIDE_METEOR_FALLS_TEAM_MAGMA
	setflag FLAG_HIDE_MT_CHIMNEY_TEAM_AQUA
	setflag FLAG_HIDE_MT_CHIMNEY_TEAM_MAGMA
	clearflag FLAG_HIDE_MT_CHIMNEY_TRAINERS
	clearflag FLAG_HIDE_MT_CHIMNEY_LAVA_COOKIE_LADY
	setflag FLAG_HIDE_ROUTE_119_TEAM_AQUA
	setflag FLAG_HIDE_WEATHER_INSTITUTE_2F_AQUA_GRUNT_M
	clearflag FLAG_HIDE_WEATHER_INSTITUTE_1F_WORKERS
	setvar VAR_WEATHER_INSTITUTE_STATE, 3
	setflag FLAG_HIDE_ROUTE_121_TEAM_AQUA_GRUNTS
	setvar VAR_ROUTE121_STATE, 1
	setflag FLAG_HIDE_MT_PYRE_SUMMIT_TEAM_AQUA
	setflag FLAG_HIDE_MT_PYRE_SUMMIT_ARCHIE
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_DEPART
	end

Genesis_EventScript_MaisonGarcon::
	setrespawn HEAL_LOCATION_LITTLEROOT_TOWN_BRENDANS_HOUSE_2F
	setvar VAR_LITTLEROOT_INTRO_STATE, 1
	setflag FLAG_HIDE_LITTLEROOT_TOWN_MAYS_HOUSE_MOM
	setflag FLAG_HIDE_LITTLEROOT_TOWN_BRENDANS_HOUSE_RIVAL_MOM
	setflag FLAG_HIDE_LITTLEROOT_TOWN_BRENDANS_HOUSE_RIVAL_SIBLING
	setflag FLAG_HIDE_LITTLEROOT_TOWN_BRENDANS_HOUSE_2F_POKE_BALL
	setvar VAR_LITTLEROOT_HOUSES_STATE_BRENDAN, 2
	return

Genesis_EventScript_MaisonFille::
	setrespawn HEAL_LOCATION_LITTLEROOT_TOWN_MAYS_HOUSE_2F
	setvar VAR_LITTLEROOT_INTRO_STATE, 2
	setflag FLAG_HIDE_LITTLEROOT_TOWN_BRENDANS_HOUSE_MOM
	setflag FLAG_HIDE_LITTLEROOT_TOWN_MAYS_HOUSE_RIVAL_MOM
	setflag FLAG_HIDE_LITTLEROOT_TOWN_MAYS_HOUSE_RIVAL_SIBLING
	setflag FLAG_HIDE_LITTLEROOT_TOWN_MAYS_HOUSE_2F_POKE_BALL
	setvar VAR_LITTLEROOT_HOUSES_STATE_MAY, 2
	return

@ --- Départ : maman, les chaussures, et en route ---------------------
Genesis_EventScript_PlacerMamanGarcon::
	setobjectxyperm LOCALID_LITTLEROOT_MOM, 5, 9
	setobjectmovementtype LOCALID_LITTLEROOT_MOM, MOVEMENT_TYPE_FACE_RIGHT
	return

Genesis_EventScript_PlacerMamanFille::
	setobjectxyperm LOCALID_LITTLEROOT_MOM, 14, 9
	setobjectmovementtype LOCALID_LITTLEROOT_MOM, MOVEMENT_TYPE_FACE_RIGHT
	return

Genesis_EventScript_DepartGarcon::
	setvar VAR_0x8009, 5
	goto Genesis_EventScript_Depart
	end

Genesis_EventScript_DepartFille::
	setvar VAR_0x8009, 14
	goto Genesis_EventScript_Depart
	end

Genesis_EventScript_Depart::
	lockall
	setvar VAR_0x800A, 8
	turnobject LOCALID_PLAYER, DIR_WEST
	delay 30
	msgbox Genesis_Texte_MamanArrivee, MSGBOX_DEFAULT
	setspeaker SP_NAME_NONE
	playfanfare MUS_OBTAIN_ITEM
	message LittlerootTown_Text_SwitchShoesWithRunningShoes
	waitfanfare
	setflag FLAG_RECEIVED_RUNNING_SHOES
	setflag FLAG_SYS_B_DASH
	msgbox Genesis_Texte_MamanVaVoirSeko, MSGBOX_DEFAULT
	closemessage
	applymovement LOCALID_LITTLEROOT_MOM, Common_Movement_WalkInPlaceFasterUp
	waitmovement 0
	opendoor VAR_0x8009, VAR_0x800A
	waitdooranim
	applymovement LOCALID_LITTLEROOT_MOM, LittlerootTown_Movement_MomExitThroughDoor
	waitmovement 0
	hideobjectat LOCALID_LITTLEROOT_MOM, MAP_LITTLEROOT_TOWN
	closedoor VAR_0x8009, VAR_0x800A
	waitdooranim
	removeobject LOCALID_LITTLEROOT_MOM
	setvar VAR_LITTLEROOT_INTRO_STATE, 7
	clearflag FLAG_HIDE_MAP_NAME_POPUP
	releaseall
	end

@ --- Laboratoire : Pokédex, Balls, et la liberté -----------------------
Genesis_EventScript_SekoConfiePokedex::
	msgbox Genesis_Texte_SekoPokedex, MSGBOX_DEFAULT
	setspeaker SP_NAME_NONE
	call LittlerootTown_ProfessorBirchsLab_EventScript_ReceivePokedex
	setflag FLAG_SYS_NATIONAL_DEX
	special EnableNationalPokedex
	msgbox Genesis_Texte_SekoBalls, MSGBOX_DEFAULT
	setspeaker SP_NAME_NONE
	giveitem ITEM_POKE_BALL, 10
	giveitem ITEM_TOWN_MAP
	msgbox Genesis_Texte_SekoPokenav, MSGBOX_DEFAULT
	setspeaker SP_NAME_NONE
	playfanfare MUS_OBTAIN_ITEM
	message RustboroCity_DevonCorp_3F_Text_ReceivedPokenav
	waitfanfare
	setflag FLAG_SYS_POKENAV_GET
	msgbox Genesis_Texte_SekoLiberte, MSGBOX_DEFAULT
	closemessage
	setvar VAR_BIRCH_LAB_STATE, 5
	setflag FLAG_ADVENTURE_STARTED
	setvar VAR_LITTLEROOT_TOWN_STATE, 4
	clearflag FLAG_HIDE_ROUTE_101_BOY
	call Genesis_EventScript_Histoire_Bois
	releaseall
	end

@ --- Fil de l'histoire ---------------------------------------------------
@ Chaque épisode, une fois terminé, prépare le suivant : l'exploration reste
@ libre et le scénario garde sa cohérence quel que soit l'ordre des visites.
Genesis_EventScript_Histoire_Bois::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_BOIS
	return

Genesis_EventScript_Histoire_Vol::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_VOL
	setvar VAR_RUSTBORO_CITY_STATE, 1
	return

Genesis_EventScript_Histoire_Tunnel::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_TUNNEL
	return

Genesis_EventScript_Histoire_Livraison::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_LIVRAISON
	return

Genesis_EventScript_Histoire_Meteorite::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_METEORITE
	clearflag FLAG_HIDE_METEOR_FALLS_TEAM_MAGMA
	return

Genesis_EventScript_Histoire_Chimnee::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_CHIMNEE
	clearflag FLAG_HIDE_MT_CHIMNEY_TEAM_AQUA
	clearflag FLAG_HIDE_MT_CHIMNEY_TEAM_MAGMA
	setflag FLAG_HIDE_MT_CHIMNEY_TRAINERS
	setflag FLAG_HIDE_MT_CHIMNEY_LAVA_COOKIE_LADY
	return

Genesis_EventScript_Histoire_Institut::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_INSTITUT
	clearflag FLAG_HIDE_MT_CHIMNEY_TRAINERS
	clearflag FLAG_HIDE_ROUTE_119_TEAM_AQUA
	setflag FLAG_HIDE_WEATHER_INSTITUTE_1F_WORKERS
	setvar VAR_WEATHER_INSTITUTE_STATE, 0
	return

Genesis_EventScript_Histoire_Memoria::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_MEMORIA
	clearflag FLAG_HIDE_WEATHER_INSTITUTE_1F_WORKERS
	clearflag FLAG_HIDE_ROUTE_121_TEAM_AQUA_GRUNTS
	setvar VAR_ROUTE121_STATE, 0
	clearflag FLAG_HIDE_MT_PYRE_SUMMIT_TEAM_AQUA
	clearflag FLAG_HIDE_MT_PYRE_SUMMIT_ARCHIE
	return

Genesis_EventScript_Histoire_Magma::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_MAGMA
	return

Genesis_EventScript_Histoire_SousMarin::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_SOUS_MARIN
	return

Genesis_EventScript_Histoire_Aqua::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_AQUA
	return

Genesis_EventScript_Histoire_Espace::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_ESPACE
	setflag FLAG_HIDE_AQUA_HIDEOUT_GRUNTS
	call EventScript_HideMrBriney
	clearflag FLAG_HIDE_SLATEPORT_CITY_STERNS_SHIPYARD_MR_BRINEY
	clearflag FLAG_UNKNOWN_0x393
	clearflag FLAG_HIDE_SLATEPORT_CITY_HARBOR_PATRONS
	clearflag FLAG_HIDE_MOSSDEEP_CITY_TEAM_MAGMA
	clearflag FLAG_HIDE_MOSSDEEP_CITY_SPACE_CENTER_1F_TEAM_MAGMA
	clearflag FLAG_HIDE_MOSSDEEP_CITY_SPACE_CENTER_2F_TEAM_MAGMA
	clearflag FLAG_HIDE_MOSSDEEP_CITY_SPACE_CENTER_2F_STEVEN
	setvar VAR_MOSSDEEP_CITY_STATE, 1
	setflag FLAG_HIDE_MOSSDEEP_CITY_SPACE_CENTER_1F_STEVEN
	setvar VAR_MOSSDEEP_SPACE_CENTER_STATE, 1
	return

Genesis_EventScript_Histoire_Abysses::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_ABYSSES
	return

Genesis_EventScript_Histoire_Cieux::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_CIEUX
	return

@ Max et Arthur sont repartis : la crise est terminée
Genesis_EventScript_Histoire_Ligue::
	setvar VAR_GENESIS_HISTOIRE, HISTOIRE_LIGUE
	call_if_set FLAG_BADGE08_GET, Genesis_EventScript_AtalanopolisApaisee
	return

@ Badge d'Atalanopolis obtenu et crise terminée, dans n'importe quel ordre
Genesis_EventScript_AtalanopolisApaisee::
	goto_if_lt VAR_SOOTOPOLIS_CITY_STATE, 5, Common_EventScript_NopReturn
	setflag FLAG_HIDE_SOOTOPOLIS_CITY_RESIDENTS
	setflag FLAG_HIDE_SOOTOPOLIS_CITY_STEVEN
	setflag FLAG_HIDE_SOOTOPOLIS_CITY_WALLACE
	setvar VAR_SOOTOPOLIS_CITY_STATE, 6
	clearflag FLAG_HIDE_SOOTOPOLIS_CITY_MAN_1
	return

@ --- Champions : l'outil qui va avec le Badge ------------------------------
@ VAR_0x8004 : CS à offrir. Ne donne rien si le joueur la possède déjà.
Genesis_EventScript_OutilCoupe::
	goto_if_set FLAG_RECEIVED_HM_CUT, Common_EventScript_NopReturn
	msgbox Genesis_Texte_ChampionOutil, MSGBOX_DEFAULT
	giveitem ITEM_HM_CUT
	setflag FLAG_RECEIVED_HM_CUT
	return

Genesis_EventScript_OutilFlash::
	goto_if_set FLAG_RECEIVED_HM_FLASH, Common_EventScript_NopReturn
	msgbox Genesis_Texte_ChampionOutil, MSGBOX_DEFAULT
	giveitem ITEM_HM_FLASH
	setflag FLAG_RECEIVED_HM_FLASH
	return

Genesis_EventScript_OutilEclateRoc::
	goto_if_set FLAG_RECEIVED_HM_ROCK_SMASH, Common_EventScript_NopReturn
	msgbox Genesis_Texte_ChampionOutil, MSGBOX_DEFAULT
	giveitem ITEM_HM_ROCK_SMASH
	setflag FLAG_RECEIVED_HM_ROCK_SMASH
	return

Genesis_EventScript_OutilForce::
	goto_if_set FLAG_RECEIVED_HM_STRENGTH, Common_EventScript_NopReturn
	msgbox Genesis_Texte_ChampionOutil, MSGBOX_DEFAULT
	giveitem ITEM_HM_STRENGTH
	setflag FLAG_RECEIVED_HM_STRENGTH
	return

Genesis_EventScript_OutilVol::
	goto_if_set FLAG_RECEIVED_HM_FLY, Common_EventScript_NopReturn
	msgbox Genesis_Texte_ChampionOutil, MSGBOX_DEFAULT
	giveitem ITEM_HM_FLY
	setflag FLAG_RECEIVED_HM_FLY
	return

Genesis_EventScript_OutilPlongee::
	goto_if_set FLAG_RECEIVED_HM_DIVE, Common_EventScript_NopReturn
	msgbox Genesis_Texte_ChampionOutil, MSGBOX_DEFAULT
	giveitem ITEM_HM_DIVE
	setflag FLAG_RECEIVED_HM_DIVE
	return

Genesis_EventScript_OutilCascade::
	goto_if_set FLAG_RECEIVED_HM_WATERFALL, Common_EventScript_NopReturn
	msgbox Genesis_Texte_ChampionOutil, MSGBOX_DEFAULT
	giveitem ITEM_HM_WATERFALL
	setflag FLAG_RECEIVED_HM_WATERFALL
	return

@ Remises « historiques » : la CS si elle manque, sinon un cadeau utile
Genesis_EventScript_DonnerPlongee::
	goto_if_set FLAG_RECEIVED_HM_DIVE, Genesis_EventScript_CadeauDeRemplacement
	giveitem ITEM_HM_DIVE
	setflag FLAG_RECEIVED_HM_DIVE
	return

Genesis_EventScript_DonnerCascade::
	goto_if_set FLAG_RECEIVED_HM_WATERFALL, Genesis_EventScript_CadeauDeRemplacement
	giveitem ITEM_HM_WATERFALL
	setflag FLAG_RECEIVED_HM_WATERFALL
	return

Genesis_EventScript_DonnerVol::
	goto_if_set FLAG_RECEIVED_HM_FLY, Genesis_EventScript_CadeauDeRemplacement
	giveitem ITEM_HM_FLY
	setflag FLAG_RECEIVED_HM_FLY
	return

Genesis_EventScript_DonnerForce::
	goto_if_set FLAG_RECEIVED_HM_STRENGTH, Genesis_EventScript_CadeauDeRemplacement
	giveitem ITEM_HM_STRENGTH
	setflag FLAG_RECEIVED_HM_STRENGTH
	return

Genesis_EventScript_CadeauDeRemplacement::
	giveitem ITEM_RARE_CANDY, 2
	return

@ --- Clémenti-Ville ---------------------------------------------------------
@ Après l'initiation de Timmy : l'Arène de papa est ouverte, sans condition
Genesis_EventScript_ArenePapaOuverte::
	msgbox Genesis_Texte_PapaArenesLibres, MSGBOX_DEFAULT
	closemessage
	setvar VAR_PETALBURG_GYM_STATE, 6
	call Common_EventScript_ReadyPetalburgGymForBattle
	fadescreen FADE_TO_BLACK
	playse SE_DOOR
	delay 30
	warpsilent MAP_PETALBURG_CITY_GYM, 4, 109
	waitstate
	releaseall
	end

Genesis_EventScript_PereDeTimmySurf::
	msgbox Genesis_Texte_PapaTimmySurf, MSGBOX_DEFAULT
	giveitem ITEM_HM_SURF
	setflag FLAG_RECEIVED_HM_SURF
	msgbox PetalburgCity_WallysHouse_Text_SurfGoAllSortsOfPlaces, MSGBOX_DEFAULT
	msgbox Genesis_Texte_OutilSansApprendre, MSGBOX_DEFAULT
	release
	end

@ --- Voltère quitte son Arène quand papa et lui ont été battus --------------
Genesis_EventScript_VoltereEnVille::
	goto_if_unset FLAG_BADGE03_GET, Common_EventScript_NopReturn
	goto_if_unset FLAG_BADGE05_GET, Common_EventScript_NopReturn
	goto_if_ge VAR_NEW_MAUVILLE_STATE, 2, Common_EventScript_NopReturn
	setflag FLAG_HIDE_MAUVILLE_GYM_WATTSON
	clearflag FLAG_HIDE_MAUVILLE_CITY_WATTSON
	return

@ --- Timmy n'attend à Lavandia que si on l'a déjà rencontré -----------------
Genesis_EventScript_TimmyALavandia::
	goto_if_set FLAG_DEFEATED_WALLY_MAUVILLE, Common_EventScript_NopReturn
	setflag FLAG_HIDE_MAUVILLE_CITY_WALLY
	setflag FLAG_HIDE_MAUVILLE_CITY_WALLYS_UNCLE
	goto_if_lt VAR_PETALBURG_CITY_STATE, 3, Common_EventScript_NopReturn
	clearflag FLAG_HIDE_MAUVILLE_CITY_WALLY
	clearflag FLAG_HIDE_MAUVILLE_CITY_WALLYS_UNCLE
	return

@ --- Personnages rencontrés avant leur épisode -------------------------------
Genesis_EventScript_DockSansColis::
	applymovement LOCALID_DOCK, Common_Movement_FacePlayer
	waitmovement 0
	msgbox Genesis_Texte_DockSansColis, MSGBOX_DEFAULT
	releaseall
	end

Genesis_EventScript_PierreSansLettre::
	msgbox Genesis_Texte_PierreSansLettre, MSGBOX_DEFAULT
	release
	end

@ --- Ligue : huit Badges, et la crise climatique résolue ---------------------
Genesis_EventScript_LigueManqueBadges::
	playse SE_FAILURE
	setvar VAR_0x8005, NUM_BADGES
	subvar VAR_0x8005, VAR_RESULT
	buffernumberstring STR_VAR_1, VAR_0x8005
	msgbox Genesis_Texte_LigueBadges, MSGBOX_DEFAULT
	releaseall
	end

Genesis_EventScript_LigueFermee::
	playse SE_FAILURE
	msgbox Genesis_Texte_LigueHistoire, MSGBOX_DEFAULT
	releaseall
	end

@ --- Guide du désert (Route 111) ------------------------------------------------
Genesis_EventScript_GuideDesert::
	lock
	faceplayer
	checkitem ITEM_GO_GOGGLES
	goto_if_eq VAR_RESULT, TRUE, Genesis_EventScript_GuideDesertDeja
	msgbox Genesis_Texte_GuideDesert, MSGBOX_YESNO
	goto_if_eq VAR_RESULT, NO, Genesis_EventScript_GuideDesertRefus
	checkmoney 500
	goto_if_eq VAR_RESULT, FALSE, Genesis_EventScript_GuideDesertPauvre
	removemoney 500
	playse SE_SHOP
	waitse
	giveitem ITEM_GO_GOGGLES
	setflag FLAG_RECEIVED_GO_GOGGLES
	msgbox Genesis_Texte_GuideDesertMerci, MSGBOX_DEFAULT
	release
	end

Genesis_EventScript_GuideDesertDeja::
	msgbox Genesis_Texte_GuideDesertDeja, MSGBOX_DEFAULT
	release
	end

Genesis_EventScript_GuideDesertRefus::
	msgbox Genesis_Texte_GuideDesertRefus, MSGBOX_DEFAULT
	release
	end

Genesis_EventScript_GuideDesertPauvre::
	msgbox Genesis_Texte_GuideDesertPauvre, MSGBOX_DEFAULT
	release
	end

Genesis_EventScript_PapaFin::
	release
	end
