Valaurore_Maison2_MapScripts::
	.byte 0

Valaurore_Maison2_EventScript_Conteur::
	lock
	faceplayer
	goto_if_set FLAG_RECIT_PARAPET, Valaurore_Maison2_EventScript_ConteurParapetLu
	call_if_unset FLAG_RECIT_ALPHABET, Valaurore_Maison2_EventScript_ConteurAlphabet
	dire Genesis_Texte_ConteurParapet
	release
	end

Valaurore_Maison2_EventScript_ConteurAlphabet::
	dire Genesis_Texte_Conteur
	setflag FLAG_RECIT_ALPHABET
	playse SE_PIN
	dire Genesis_Texte_AlphabetNote
	scene SCENE_NOTE, 11
	return

Valaurore_Maison2_EventScript_ConteurParapetLu::
	dire Genesis_Texte_ConteurParapetLu
	release
	end

