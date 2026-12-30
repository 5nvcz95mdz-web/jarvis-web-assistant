Valaurore_Maison1_MapScripts::
	.byte 0

Valaurore_Maison1_EventScript_Herboriste::
	lock
	faceplayer
	goto_if_ge VAR_GENESIS_LAVIS, LAVIS_ATTEND, Genesis_EventScript_HerboristeActeDeux
	goto_if_set FLAG_GENESIS_CADEAU_HERBORISTE, Valaurore_Maison1_EventScript_HerboristeDeja
	msgbox Genesis_Texte_Herboriste, MSGBOX_DEFAULT
	giveitem ITEM_ORAN_BERRY, 5
	goto_if_eq VAR_RESULT, FALSE, Common_EventScript_ShowBagIsFull
	giveitem ITEM_LUM_BERRY, 1
	setflag FLAG_GENESIS_CADEAU_HERBORISTE
Valaurore_Maison1_EventScript_HerboristeDeja::
	msgbox Genesis_Texte_HerboristeDeja, MSGBOX_DEFAULT
	indice FLAG_INDICE_LISON
	release
	end

