# Journal de développement

## 29/12/2026
- **Audit** : archive et ROM contrôlées ; même programme que la décompilation publique (15 246 / 15 744 fonctions identiques).
- **Compilation** : original recompilé à l'octet près ; moteur `expansion` compilé (27,1 Mo).
- **Banc d'essai** : `banc/runner.c`, `banc/emu.py` ; ROM française et moteur démarrent.
- **Localisation** : `align_fr.py`, `gen3text.py`, `fr_dict.py` (99,4 % des textes) ; `typo_fr.py` (15/15) ; `l10n/messages_combat.fr.txt` (658 messages, variables contrôlées).
- **Continuité** : fichiers de mémoire, `amorcer.sh`, `sauver.sh`, `controle_publication.py`.
