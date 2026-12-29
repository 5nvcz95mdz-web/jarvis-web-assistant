#ifndef GUARD_GENESIS_BANC_H
#define GUARD_GENESIS_BANC_H

#include "config/genesis.h"

#if GENESIS_BANC
void GenesisBanc_Executer(void);
#else
static inline void GenesisBanc_Executer(void) {}
#endif

#endif // GUARD_GENESIS_BANC_H
