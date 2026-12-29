Valaurore_Boutique_MapScripts::
	.byte 0

Valaurore_Boutique_EventScript_Vendeur::
	lock
	faceplayer
	message gText_HowMayIServeYou
	waitmessage
	pokemart Valaurore_Boutique_Articles
	msgbox gText_PleaseComeAgain, MSGBOX_DEFAULT
	release
	end

	.align 2
Valaurore_Boutique_Articles:
	.2byte ITEM_POKE_BALL
	.2byte ITEM_GREAT_BALL
	.2byte ITEM_POTION
	.2byte ITEM_SUPER_POTION
	.2byte ITEM_ANTIDOTE
	.2byte ITEM_PARALYZE_HEAL
	.2byte ITEM_AWAKENING
	.2byte ITEM_ESCAPE_ROPE
	.2byte ITEM_REPEL
	pokemartlistend

Valaurore_Boutique_EventScript_Client::
	msgbox Genesis_Texte_ClientBoutique, MSGBOX_NPC
	end

