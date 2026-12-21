/** aviso.js — explica o caminho do aviso até o WhatsApp e deixa testar. */
import { $ } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import { prepararTesteDeAviso } from '../components/aviso-teste.js';

const sessao = exigirLogin({ apenasAdmin: true });
montarLayout('aviso', sessao);
prepararTesteDeAviso($('#testar-aviso'), $('#teste-resultado'));
