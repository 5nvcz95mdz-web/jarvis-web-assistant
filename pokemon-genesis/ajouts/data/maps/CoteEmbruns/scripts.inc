CoteEmbruns_MapScripts::
	.byte 0

CoteEmbruns_EventScript_Peintre::
	parle Genesis_Texte_Peintre, FLAG_INDICE_BLANDINE
	release
	end

CoteEmbruns_EventScript_Baigneur::
	lock
	faceplayer
	dire Genesis_Texte_Baigneur
	defi TRAINER_VALLEE_PETIT_TOM, Genesis_Texte_DefiTom, Genesis_Texte_PerduTom, Genesis_Texte_ApresTom
	release
	end

CoteEmbruns_EventScript_PanneauPhare::
	msgbox Genesis_Texte_PanneauPhare, MSGBOX_SIGN
	end

CoteEmbruns_EventScript_ObjetPlage::
	finditem ITEM_PEARL
	end
