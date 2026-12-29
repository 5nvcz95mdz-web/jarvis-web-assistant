Valaurore_CentrePokemon_RDC_MapScripts::
	map_script MAP_SCRIPT_ON_TRANSITION, Valaurore_CentrePokemon_RDC_OnTransition
	map_script MAP_SCRIPT_ON_RESUME, CableClub_OnResume
	.byte 0

Valaurore_CentrePokemon_RDC_OnTransition:
	setrespawn HEAL_LOCATION_VALAURORE
	end

Valaurore_CentrePokemon_RDC_EventScript_Infirmiere::
	setvar VAR_0x800B, LOCALID_VALAURORE_INFIRMIERE
	call Common_EventScript_PkmnCenterNurse
	waitmessage
	waitbuttonpress
	release
	end

Valaurore_CentrePokemon_RDC_EventScript_Voyageur::
	msgbox Genesis_Texte_Voyageur, MSGBOX_NPC
	end

Valaurore_CentrePokemon_RDC_EventScript_Cliente::
	msgbox Genesis_Texte_Cliente, MSGBOX_NPC
	end

