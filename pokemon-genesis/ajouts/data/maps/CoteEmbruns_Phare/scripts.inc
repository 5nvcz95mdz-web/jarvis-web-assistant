CoteEmbruns_Phare_MapScripts::
	.byte 0

CoteEmbruns_Phare_EventScript_Gardien::
	lock
	faceplayer
	goto_if_set FLAG_RECIT_GARDIEN_PHARE, CoteEmbruns_Phare_EventScript_GardienAmi
	setflag FLAG_RECIT_GARDIEN_PHARE
	dire Genesis_Texte_GardienPhare
	release
	end

CoteEmbruns_Phare_EventScript_GardienAmi::
	dire Genesis_Texte_GardienPhareAmi
	release
	end

