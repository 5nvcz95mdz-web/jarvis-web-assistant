CretesEole_MapScripts::
	.byte 0

CretesEole_EventScript_Randonneur::
	msgbox Genesis_Texte_Randonneur, MSGBOX_NPC
	end

CretesEole_EventScript_Chercheuse::
	msgbox Genesis_Texte_Chercheuse, MSGBOX_NPC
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

