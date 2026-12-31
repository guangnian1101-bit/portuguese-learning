// ============================================
// pages/speaking.js — 口语场景对话
// 6 个日常场景，每场景 5-7 轮：对方说一句（葡语一行、中文一行，🔊 TTS），
// 用户三选一回复（选项葡语 + 中文翻译括号），或自由输入（包含关键词算通过，给参考句）。
// 完成场景 store.updateStreak()。场景用词为欧洲葡语（tu 形、autocarro、telemóvel、sumo、ementa…）。
// ============================================

import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { speak } from '../audio.js?v=46';

// 每轮：them 对方的话；options 三个回复（good=自然得体，fb=选后反馈）；
// keys 自由输入判定关键词（忽略重音大小写，含任一算通过）；参考句取第一个 good 选项。
const SCENES = [
  {
    id: 'cafe', icon: '☕', title: '咖啡馆点单', ptTitle: 'No café', level: 'A1',
    desc: '在 pastelaria 点咖啡和蛋挞，结账告别', who: 'Empregado 店员',
    rounds: [
      { them: { pt: 'Bom dia! O que é que vai ser?', cn: '早上好！您要来点什么？' },
        options: [
          { pt: 'Queria um café e um pastel de nata, se faz favor.', cn: '想要一杯咖啡和一个蛋挞，麻烦了。', good: true, fb: '很地道：点单用 queria（想要）+ se faz favor，礼貌又自然。' },
          { pt: 'Um café, obrigado.', cn: '一杯咖啡，谢谢。', good: true, fb: '简洁自然，本地人也常这样说。想更完整可以用 queria…。' },
          { pt: 'Dá-me um café!', cn: '给我一杯咖啡！', good: false, fb: '能听懂，但 dá-me 是命令式，对店员有点生硬。换成 queria… se faz favor 更好。' },
        ], keys: ['café', 'pastel', 'queria'] },
      { them: { pt: 'O café é cheio ou curto?', cn: '咖啡要满杯的还是浓缩短杯的？' },
        options: [
          { pt: 'Cheio, se faz favor.', cn: '满杯的，麻烦了。', good: true, fb: '对。在葡萄牙 café cheio 是满杯，curto 是短杯浓缩。' },
          { pt: 'Curto, obrigado.', cn: '短杯的，谢谢。', good: true, fb: '也可以，看你口味。' },
          { pt: 'Sim, obrigado.', cn: '是的，谢谢。', good: false, fb: '对方问的是二选一（cheio ou curto），只答 sim 对方不知道你要哪种。' },
        ], keys: ['cheio', 'curto'] },
      { them: { pt: 'Vai comer aqui ou é para levar?', cn: '在这里吃，还是带走？' },
        options: [
          { pt: 'É para comer aqui.', cn: '在这里吃。', good: true, fb: '自然。para levar = 带走，para comer aqui = 堂食。' },
          { pt: 'Para levar, se faz favor.', cn: '带走，麻烦了。', good: true, fb: '没问题，赶时间就带走。' },
          { pt: 'Sim, aqui e ali.', cn: '是的，这里和那里。', good: false, fb: '答得含糊。直接说 é para comer aqui 或 para levar 就好。' },
        ], keys: ['aqui', 'levar'] },
      { them: { pt: 'Quer mais alguma coisa?', cn: '还要别的吗？' },
        options: [
          { pt: 'Não, obrigado. Quanto é?', cn: '不用了，谢谢。多少钱？', good: true, fb: '顺势问价钱，衔接很自然。' },
          { pt: 'Só isso, obrigado.', cn: '就这些，谢谢。', good: true, fb: 'só isso 是点单收尾的常用说法。' },
          { pt: 'Quero tudo!', cn: '我全都要！', good: false, fb: '开玩笑可以，真点单别这样说，店员会愣住。' },
        ], keys: ['quanto', 'só isso', 'não'] },
      { them: { pt: 'São dois euros e cinquenta.', cn: '一共两欧五十。' },
        options: [
          { pt: 'Posso pagar com cartão?', cn: '可以刷卡吗？', good: true, fb: '实用。很多小 café 只收现金，先问一句不吃亏。' },
          { pt: 'Aqui tem. Pode ficar com o troco.', cn: '给您，零钱不用找了。', good: true, fb: '大方。troco 是「找零」，欧葡日常词。' },
          { pt: 'Está muito caro!', cn: '太贵了！', good: false, fb: '两欧五在里斯本算正常价，这样说有点失礼。' },
        ], keys: ['cartão', 'troco', 'aqui tem'] },
      { them: { pt: 'Obrigado! Tenha um bom dia.', cn: '谢谢！祝您一天愉快。' },
        options: [
          { pt: 'Obrigado, igualmente!', cn: '谢谢，您也是！', good: true, fb: 'igualmente = 您也一样，告别时的万能回复。' },
          { pt: 'Bom dia!', cn: '祝您愉快！', good: true, fb: '也可以，简短友好。' },
          { pt: 'De nada.', cn: '不客气。', good: false, fb: 'de nada 是回应别人道谢时用的，这里对方在祝你愉快，回 igualmente 才对。' },
        ], keys: ['igualmente', 'obrigado', 'bom dia'] },
    ],
  },
  {
    id: 'restaurante', icon: '🍽️', title: '餐厅吃饭', ptTitle: 'No restaurante', level: 'A2',
    desc: '没预订找座、看 ementa 点菜、结账', who: 'Empregado 服务员',
    rounds: [
      { them: { pt: 'Boa noite! Tem reserva?', cn: '晚上好！您有预订吗？' },
        options: [
          { pt: 'Não tenho reserva. Há mesa para dois?', cn: '没预订。有两人桌吗？', good: true, fb: '清楚直接，há mesa para dois 是找座标准句。' },
          { pt: 'Não, mas queria uma mesa, se faz favor.', cn: '没有，但想要一张桌子，麻烦了。', good: true, fb: '也可以，记得说几个人更好。' },
          { pt: 'Sim, tenho muita fome.', cn: '是的，我很饿。', good: false, fb: '对方问有没有预订（reserva），不是问饿不饿。' },
        ], keys: ['mesa', 'reserva'] },
      { them: { pt: 'Aqui está a ementa. Quer começar com alguma entrada?', cn: '这是菜单。想先来点前菜吗？' },
        options: [
          { pt: 'Queria a sopa do dia, se faz favor.', cn: '想要今日例汤，麻烦了。', good: true, fb: 'ementa 是欧葡的「菜单」（巴西说 cardápio）；sopa do dia 很常见。' },
          { pt: 'Para mim, só o prato principal.', cn: '我只要主菜就好。', good: true, fb: '没问题，para mim 是点菜时的常用开头。' },
          { pt: 'A ementa está muito boa.', cn: '这菜单很好。', good: false, fb: '对方在问要不要前菜（entrada），夸菜单答非所问。' },
        ], keys: ['sopa', 'entrada', 'prato principal'] },
      { them: { pt: 'E para prato principal, o que vai ser?', cn: '主菜要什么呢？' },
        options: [
          { pt: 'Para mim, o bacalhau à brás.', cn: '我要鳕鱼炒薯丝（bacalhau à brás）。', good: true, fb: '经典葡式菜，点它不会错。' },
          { pt: 'Queria o bife com batatas fritas.', cn: '想要牛排配薯条。', good: true, fb: 'batatas fritas 是欧葡说法，点单很顺。' },
          { pt: 'Um café, se faz favor.', cn: '一杯咖啡，麻烦了。', good: false, fb: 'café 一般是饭后才点的，现在对方在问主菜。' },
        ], keys: ['bacalhau', 'bife', 'frango', 'peixe'] },
      { them: { pt: 'Para beber, vinho ou água?', cn: '喝的要葡萄酒还是水？' },
        options: [
          { pt: 'Uma garrafa de vinho verde, se faz favor.', cn: '一瓶绿酒，麻烦了。', good: true, fb: 'vinho verde 是葡萄牙特色，清爽配海鲜。' },
          { pt: 'Água sem gás, obrigado.', cn: '无气泡水，谢谢。', good: true, fb: 'sem gás = 无气，com gás = 有气，欧葡点水必备。' },
          { pt: 'Um sumo de laranja, se faz favor.', cn: '一杯橙汁，麻烦了。', good: true, fb: 'sumo 是欧葡的「果汁」（巴西说 suco），用对了。' },
        ], keys: ['vinho', 'água', 'sumo'] },
      { them: { pt: 'Gostou da comida?', cn: '吃得还满意吗？' },
        options: [
          { pt: 'Estava tudo ótimo, obrigado.', cn: '都非常好，谢谢。', good: true, fb: 'estava tudo ótimo 是夸一顿饭的自然说法。' },
          { pt: 'Sim, muito bom.', cn: '是的，很好吃。', good: true, fb: '简短肯定，没问题。' },
          { pt: 'Não gosto de bacalhau.', cn: '我不喜欢鳕鱼。', good: false, fb: '刚才点的就是 bacalhau，这样回前后矛盾，也有点扫兴。' },
        ], keys: ['ótimo', 'muito bom', 'gostei'] },
      { them: { pt: 'Quer sobremesa ou café?', cn: '要甜点还是咖啡？' },
        options: [
          { pt: 'Um café e a conta, se faz favor.', cn: '一杯咖啡，再麻烦结账。', good: true, fb: '饭后 café + 要 conta，一气呵成。' },
          { pt: 'Só a conta, obrigado.', cn: '只要结账，谢谢。', good: true, fb: '干脆利落。' },
          { pt: 'A conta está errada.', cn: '账单算错了。', good: false, fb: '还没看到账单呢，先要 conta 再说。' },
        ], keys: ['conta', 'café'] },
      { them: { pt: 'Aqui está a conta. Obrigado e boa noite!', cn: '这是账单。谢谢，晚安！' },
        options: [
          { pt: 'Obrigado, estava tudo muito bom. Boa noite!', cn: '谢谢，都很好吃。晚安！', good: true, fb: '夸一句再道别，很得体。' },
          { pt: 'Boa noite!', cn: '晚安！', good: true, fb: '简短也可以。' },
          { pt: 'De nada, boa noite.', cn: '不客气，晚安。', good: false, fb: 'de nada 用错了：是你要谢谢对方，不是对方谢你。' },
        ], keys: ['obrigado', 'boa noite'] },
    ],
  },
  {
    id: 'supermercado', icon: '🛒', title: '超市购物', ptTitle: 'No supermercado', level: 'A1',
    desc: '找商品、问收银台、会员卡和袋子', who: 'Funcionário 店员',
    rounds: [
      { them: { pt: 'Bom dia! Precisa de ajuda?', cn: '早上好！需要帮忙吗？' },
        options: [
          { pt: 'Bom dia! Onde fica o leite, se faz favor?', cn: '早上好！牛奶在哪里，麻烦了？', good: true, fb: 'onde fica… 是问位置的万能句。' },
          { pt: 'Sim, procuro arroz.', cn: '是的，我在找大米。', good: true, fb: 'procuro…（我在找…）也很自然。' },
          { pt: 'Não preciso de nada.', cn: '我什么都不需要。', good: false, fb: '语法没错，但这样对话就结束了。练习时试着问个位置。' },
        ], keys: ['onde', 'procuro'] },
      { them: { pt: 'O leite está no corredor três, ao fundo.', cn: '牛奶在三号通道，往里面走。' },
        options: [
          { pt: 'Obrigado! E os ovos, onde estão?', cn: '谢谢！那鸡蛋在哪里？', good: true, fb: '顺势再问一样，e os ovos… 衔接自然。' },
          { pt: 'Muito obrigado.', cn: '非常感谢。', good: true, fb: '礼貌收尾，没问题。' },
          { pt: 'O corredor está longe.', cn: '通道很远。', good: false, fb: '有点抱怨的味道，先道谢再说。' },
        ], keys: ['ovos', 'obrigado'] },
      { them: { pt: 'Os ovos estão ao lado do pão. Precisa de mais alguma coisa?', cn: '鸡蛋在面包旁边。还需要别的吗？' },
        options: [
          { pt: 'Não, é só isso. Onde é a caixa?', cn: '不用了，就这些。收银台在哪？', good: true, fb: 'caixa 是收银台，é só isso 收尾很自然。' },
          { pt: 'Sim, onde fica a fruta?', cn: '是的，水果区在哪？', good: true, fb: '继续问位置，没问题。' },
          { pt: 'O pão está bom.', cn: '面包很好。', good: false, fb: '答非所问，对方在问还要不要别的。' },
        ], keys: ['caixa', 'fruta', 'só isso'] },
      { them: { pt: 'Bom dia! Tem cartão de cliente?', cn: '早上好！有会员卡吗？' },
        options: [
          { pt: 'Não tenho. Posso fazer um?', cn: '没有。可以办一张吗？', good: true, fb: 'posso fazer um? 问能不能办，实用。' },
          { pt: 'Não, obrigado.', cn: '没有，谢谢。', good: true, fb: '不想办就这样回。' },
          { pt: 'Tenho cartão de crédito.', cn: '我有信用卡。', good: false, fb: '对方问的是会员卡（cartão de cliente），不是信用卡。' },
        ], keys: ['não tenho', 'fazer'] },
      { them: { pt: 'Quer saco?', cn: '要袋子吗？' },
        options: [
          { pt: 'Sim, um saco, se faz favor.', cn: '要的，一个袋子，麻烦了。', good: true, fb: 'saco 是欧葡的购物袋；袋子要收费，记得带自己的更省。' },
          { pt: 'Não, trago o meu saco.', cn: '不用，我带了自己的袋子。', good: true, fb: '环保又省钱，trago o meu saco 很地道。' },
          { pt: 'Quero dois sacos de arroz.', cn: '我要两袋大米。', good: false, fb: '对方问要不要购物袋，不是让你再买大米。' },
        ], keys: ['saco'] },
      { them: { pt: 'São doze euros e trinta cêntimos. Dinheiro ou cartão?', cn: '一共十二欧三十。现金还是刷卡？' },
        options: [
          { pt: 'Com cartão, se faz favor.', cn: '刷卡，麻烦了。', good: true, fb: 'com cartão 回答付款方式，简洁。' },
          { pt: 'Em dinheiro. Aqui tem.', cn: '付现金。给您。', good: true, fb: 'em dinheiro + aqui tem，付现金标准句。' },
          { pt: 'Não pago.', cn: '我不付钱。', good: false, fb: '这样说会把店员吓一跳，开玩笑也别在收银台说。' },
        ], keys: ['cartão', 'dinheiro'] },
      { them: { pt: 'Aqui está o talão. Obrigado e bom dia!', cn: '这是小票。谢谢，祝您愉快！' },
        options: [
          { pt: 'Obrigado, bom dia!', cn: '谢谢，祝您愉快！', good: true, fb: 'talão 是欧葡的小票/收据，记住这个词。' },
          { pt: 'Igualmente!', cn: '您也是！', good: true, fb: 'igualmente 回应祝福，万能。' },
          { pt: 'O talão é meu?', cn: '小票是我的吗？', good: false, fb: '当然是你的。直接道谢告别就好。' },
        ], keys: ['obrigado', 'bom dia', 'igualmente'] },
    ],
  },
  {
    id: 'camara', icon: '🏛️', title: '办事 · 市政厅', ptTitle: 'Na câmara municipal', level: 'A2',
    desc: '办居住证明：证件、地址证明、填表取件', who: 'Funcionária 工作人员',
    rounds: [
      { them: { pt: 'Bom dia! Em que posso ajudar?', cn: '早上好！有什么可以帮您？' },
        options: [
          { pt: 'Bom dia! Queria pedir um atestado de residência.', cn: '早上好！我想申请一份居住证明。', good: true, fb: 'atestado de residência 是在 junta de freguesia 办的居住证明，办事高频词。' },
          { pt: 'Preciso de um documento, se faz favor.', cn: '我需要一份文件，麻烦了。', good: true, fb: '能懂，但说清具体文件（atestado…）办得更快。' },
          { pt: 'Quero um café.', cn: '我要一杯咖啡。', good: false, fb: '这里是市政厅不是 café，先说清要办什么事。' },
        ], keys: ['atestado', 'residência', 'documento'] },
      { them: { pt: 'Tem o passaporte e o título de residência consigo?', cn: '护照和居留卡带在身上吗？' },
        options: [
          { pt: 'Tenho, aqui estão.', cn: '带了，在这里。', good: true, fb: 'aqui estão（都在这儿）递证件时很自然。' },
          { pt: 'Sim, trouxe tudo.', cn: '是的，都带来了。', good: true, fb: 'trouxe tudo，一句话交代清楚。' },
          { pt: 'Esqueci-me em casa.', cn: '我忘在家里了。', good: false, fb: '那今天就办不成了。出门办事前先检查证件。' },
        ], keys: ['tenho', 'aqui estão', 'trouxe'] },
      { them: { pt: 'Preciso também de um comprovativo de morada, por exemplo uma fatura da luz.', cn: '还需要一份地址证明，比如电费单。' },
        options: [
          { pt: 'Tenho aqui a fatura da água. Serve?', cn: '我带了水费单。可以吗？', good: true, fb: 'morada 是欧葡的「地址」；serve? 是问「这个行吗」的地道说法。' },
          { pt: 'Posso enviar por e-mail?', cn: '可以邮件发过去吗？', good: true, fb: '没带纸质版时这样问很实用。' },
          { pt: 'A minha morada é muito bonita.', cn: '我的地址很漂亮。', good: false, fb: '对方要的是地址证明文件，不是夸地址。' },
        ], keys: ['fatura', 'serve', 'e-mail'] },
      { them: { pt: 'Serve, sim. Tem de preencher este formulário.', cn: '可以的。您需要填一下这张表。' },
        options: [
          { pt: 'Claro. Tem uma caneta, se faz favor?', cn: '好的。有笔吗，麻烦了？', good: true, fb: 'caneta 是欧葡的「笔」，preencher formulário 填表。' },
          { pt: 'Posso preencher em casa?', cn: '可以带回家填吗？', good: true, fb: '可以问，不过一般要当场填完。' },
          { pt: 'Não sei escrever.', cn: '我不会写字。', good: false, fb: '不会填可以请工作人员帮忙，别直接放弃。' },
        ], keys: ['caneta', 'preencher', 'formulário'] },
      { them: { pt: 'O atestado fica pronto em três dias úteis.', cn: '证明三个工作日后可以取。' },
        options: [
          { pt: 'Posso vir buscá-lo na sexta-feira?', cn: '我周五可以来取吗？', good: true, fb: 'vir buscar（来取）+ dias úteis（工作日），办事必备。' },
          { pt: 'Recebo um aviso no telemóvel?', cn: '会收到手机通知吗？', good: true, fb: 'telemóvel 是欧葡的「手机」（巴西说 celular），用对了。' },
          { pt: 'Três dias é muito tempo!', cn: '三天太久了！', good: false, fb: '抱怨没用，确认取件时间更实际。' },
        ], keys: ['buscar', 'sexta', 'telemóvel', 'aviso'] },
      { them: { pt: 'Sim, enviamos uma mensagem. Mais alguma coisa?', cn: '会的，我们会发短信。还有别的吗？' },
        options: [
          { pt: 'Não, obrigado pela ajuda.', cn: '没有了，谢谢您的帮助。', good: true, fb: 'obrigado pela ajuda，办事收尾很得体。' },
          { pt: 'É só isso, obrigado.', cn: '就这些，谢谢。', good: true, fb: '简洁收尾。' },
          { pt: 'Quero outro atestado.', cn: '我还要另一份证明。', good: false, fb: '一份就够了，别给自己找事。' },
        ], keys: ['obrigado', 'só isso'] },
    ],
  },
  {
    id: 'direcoes', icon: '🧭', title: '问路', ptTitle: 'Pedir direções', level: 'A1',
    desc: '找火车站和公交站，听懂左右转', who: 'Transeunte 路人',
    rounds: [
      { them: { pt: 'Olá! Parece perdido. Precisa de ajuda?', cn: '你好！你看起来迷路了，需要帮忙吗？' },
        options: [
          { pt: 'Olá! Sim, como é que chego à estação de comboios?', cn: '你好！是的，去火车站怎么走？', good: true, fb: 'comboio 是欧葡的「火车」（巴西说 trem）；como é que chego a… 是问路标准句。' },
          { pt: 'Onde fica a paragem do autocarro?', cn: '公交站台在哪里？', good: true, fb: 'autocarro（公交车）、paragem（站台）都是欧葡词，用对了。' },
          { pt: 'Estou perdido e triste.', cn: '我迷路了，很难过。', good: false, fb: '先说清要去哪儿，对方才能指路。' },
        ], keys: ['estação', 'comboio', 'autocarro', 'onde fica'] },
      { them: { pt: 'Segue sempre em frente e vira à esquerda no semáforo.', cn: '一直往前走，在红绿灯处左转。' },
        options: [
          { pt: 'Em frente e depois à esquerda, certo?', cn: '先直走，然后左转，对吗？', good: true, fb: '复述一遍确认，问路好习惯。注意 à esquerda 左转、à direita 右转。' },
          { pt: 'Obrigado! Fica longe?', cn: '谢谢！远吗？', good: true, fb: '顺势问距离，很自然。' },
          { pt: 'À direita, percebi.', cn: '右转，我明白了。', good: false, fb: '听反了！对方说的是 à esquerda（左转）。' },
        ], keys: ['esquerda', 'em frente', 'longe'] },
      { them: { pt: 'Não, são cinco minutos a pé.', cn: '不远，步行五分钟。' },
        options: [
          { pt: 'Ótimo! E há uma farmácia pelo caminho?', cn: '太好了！路上有一家药房吗？', good: true, fb: 'a pé = 步行；pelo caminho = 路上，顺路问一句很地道。' },
          { pt: 'Perfeito, muito obrigado.', cn: '太好了，非常感谢。', good: true, fb: '道谢收尾，没问题。' },
          { pt: 'Cinco minutos de carro?', cn: '开车五分钟？', good: false, fb: '对方说的是 a pé（步行）五分钟，不是开车。' },
        ], keys: ['farmácia', 'obrigado', 'ótimo'] },
      { them: { pt: 'Há sim, mesmo ao lado da estação.', cn: '有的，就在火车站旁边。' },
        options: [
          { pt: 'Muito obrigado pela ajuda!', cn: '非常感谢你的帮助！', good: true, fb: 'mesmo ao lado = 就在旁边；道谢很得体。' },
          { pt: 'Obrigado! Bom dia!', cn: '谢谢！祝你愉快！', good: true, fb: '简短友好。' },
          { pt: 'A farmácia é grande?', cn: '药房大吗？', good: false, fb: '不用打听药房大小，道谢出发吧。' },
        ], keys: ['obrigado'] },
      { them: { pt: 'De nada! Boa viagem!', cn: '不客气！旅途愉快！' },
        options: [
          { pt: 'Obrigado, adeus!', cn: '谢谢，再见！', good: true, fb: '自然收尾。' },
          { pt: 'Até logo!', cn: '回头见！', good: true, fb: 'até logo 也可以，口语常用。' },
          { pt: 'Boa viagem para ti também!', cn: '也祝你旅途愉快！', good: false, fb: '对方不旅行，这样回有点怪。回 obrigado 就好。' },
        ], keys: ['obrigado', 'adeus', 'até logo'] },
    ],
  },
  {
    id: 'conversa', icon: '💬', title: '朋友闲聊', ptTitle: 'Conversa fiada', level: 'A2',
    desc: '和朋友用 tu 聊近况、约周末去海滩', who: 'Amigo 朋友',
    rounds: [
      { them: { pt: 'Olá! Então, como é que estás?', cn: '嗨！最近怎么样？' },
        options: [
          { pt: 'Estou bem, obrigado. E tu?', cn: '我挺好的，谢谢。你呢？', good: true, fb: 'como é que estás 是欧葡口语的「你怎么样」，回 e tu? 把话接回去。' },
          { pt: 'Mais ou menos. E contigo?', cn: '马马虎虎。你呢？', good: true, fb: 'mais ou menos（还行吧）+ e contigo?，很口语。' },
          { pt: 'Estou na rua.', cn: '我在街上。', good: false, fb: '对方问的是近况，不是你在哪儿。' },
        ], keys: ['estou bem', 'e tu', 'contigo'] },
      { them: { pt: 'Também estou bem. O que é que tens feito?', cn: '我也挺好。你最近忙什么呢？' },
        options: [
          { pt: 'Tenho estado a aprender português.', cn: '我一直在学葡萄牙语。', good: true, fb: 'estar a + 动词原形是欧葡的进行时（巴西用 gerúndio），用对了。' },
          { pt: 'Trabalho muito, como sempre.', cn: '工作很忙，老样子。', good: true, fb: 'como sempre（老样子）很口语。' },
          { pt: 'Faço café todos os dias.', cn: '我每天做咖啡。', good: false, fb: '有点答非所问，聊聊学习或工作更自然。' },
        ], keys: ['português', 'aprender', 'trabalho'] },
      { them: { pt: 'A sério? E estás a gostar de viver cá?', cn: '真的吗？你喜欢住在这里吗？' },
        options: [
          { pt: 'Estou a gostar muito. As pessoas são simpáticas.', cn: '很喜欢。这里的人很友善。', good: true, fb: 'cá 是欧葡口语的「这里」；simpáticas 形容人友善。' },
          { pt: 'Sim, mas sinto falta da comida chinesa.', cn: '喜欢，但想念中国菜。', good: true, fb: 'sentir falta de… = 想念……，很真实的一句。' },
          { pt: 'Não gosto de cá.', cn: '我不喜欢这里。', good: false, fb: '语法不对：要说 não gosto de viver cá 或 de estar cá。' },
        ], keys: ['gostar', 'simpáticas', 'falta'] },
      { them: { pt: 'E no fim de semana, o que vais fazer?', cn: '周末你打算做什么？' },
        options: [
          { pt: 'Vou à praia com uns amigos. Queres vir?', cn: '我和几个朋友去海滩。你想来吗？', good: true, fb: 'queres vir? 是 tu 形的邀请，朋友间就这样说。' },
          { pt: 'Ainda não sei. Tens alguma ideia?', cn: '还不知道。你有什么想法？', good: true, fb: '把问题抛回去，聊天不断档。' },
          { pt: 'O fim de semana é sábado.', cn: '周末是星期六。', good: false, fb: '对方问的是你的计划，不是周末是哪天。' },
        ], keys: ['praia', 'amigos', 'ideia', 'queres'] },
      { them: { pt: 'Boa ideia! A que horas nos encontramos?', cn: '好主意！我们几点碰面？' },
        options: [
          { pt: 'Às dez, na estação. Pode ser?', cn: '十点，火车站见。可以吗？', good: true, fb: 'às dez（十点）+ pode ser?（可以吗），约时间标准句。' },
          { pt: 'De manhã, está bem?', cn: '上午，行吗？', good: true, fb: '也可以，不过定个具体时间更好。' },
          { pt: 'Encontramo-nos ontem.', cn: '我们昨天碰面。', good: false, fb: '时态错了：ontem 是昨天，约的是将来。' },
        ], keys: ['às dez', 'estação', 'manhã'] },
      { them: { pt: 'Combinado! Levo o meu telemóvel, ligo-te quando chegar.', cn: '说定了！我带手机，到了给你打电话。' },
        options: [
          { pt: 'Combinado! Até sábado!', cn: '说定了！周六见！', good: true, fb: 'telemóvel（手机）、ligo-te（给你打电话）都是欧葡说法；combinado 回应很自然。' },
          { pt: 'Perfeito, até já!', cn: '太好了，一会儿见！', good: true, fb: 'até já 是一会儿见，也可以。' },
          { pt: 'O telemóvel é novo?', cn: '手机是新的吗？', good: false, fb: '别打岔，确认约定更重要。' },
        ], keys: ['combinado', 'até sábado', 'até já'] },
      { them: { pt: 'Até sábado! Fica bem.', cn: '周六见！保重。' },
        options: [
          { pt: 'Tu também. Adeus!', cn: '你也是。再见！', good: true, fb: 'fica bem 是欧葡告别语，回 tu também 很自然。' },
          { pt: 'Até sábado!', cn: '周六见！', good: true, fb: '简短收尾，没问题。' },
          { pt: 'Fico em casa.', cn: '我待在家里。', good: false, fb: 'fica bem 是「保重」的意思，不是让你待在家里。' },
        ], keys: ['adeus', 'até sábado', 'tu também'] },
    ],
  },
];

// ---- 状态 ----
let scene = null;     // 当前场景
let roundIdx = 0;     // 当前轮次
let history = [];     // [{who:'them'|'me', pt, cn}]
let goodCount = 0;    // 自然得体的回复数
let phase = 'pick';   // 'pick' 选回复 | 'feedback' 看反馈 | 'done' 完成
let lastFeedback = null; // {good, text, ref}

const $ = id => document.getElementById(id);
const shuffle = a => [...a].sort(() => 0.5 - Math.random());
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const refOf = round => round.options.find(o => o.good) || round.options[0];

// ---- 场景列表 ----
export function render() {
  scene = null;
  $('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回首页">‹</button>
      <div><h1>口语场景</h1><p>Conversação · 在日常场景里开口说</p></div>
      <button class="icon-btn" id="sp-dark" aria-label="深色模式">◐</button>
    </header>
    <div class="pv-grid">
      ${SCENES.map(s => `
        <button class="pv-type card" data-scene="${s.id}">
          <span class="pv-type__icon">${s.icon}</span>
          <span class="pv-type__name">${s.title} <span class="pv-tag">${s.level}</span></span>
          <span class="pv-type__desc"><i>${s.ptTitle}</i> · ${s.desc}（${s.rounds.length} 轮）</span>
        </button>`).join('')}
    </div>
    <p class="pv-note">对方说一句，你三选一回复，也可以自己写一句 · 完成场景算今日打卡</p>
    <div id="sp-stage"></div>
  </div>`;
  $('sp-dark').onclick = () => { store.toggleDarkMode(); render(); };
  document.querySelectorAll('[data-scene]').forEach(b => b.onclick = () => startScene(b.dataset.scene));
}

function startScene(id) {
  scene = SCENES.find(s => s.id === id);
  roundIdx = 0; history = []; goodCount = 0; phase = 'pick'; lastFeedback = null;
  pushThem();
  renderDialogue();
}

function pushThem() {
  const r = scene.rounds[roundIdx];
  history.push({ who: 'them', pt: r.them.pt, cn: r.them.cn });
}

function bubbleHtml(m, i) {
  const mine = m.who === 'me';
  return `
  <div style="display:flex;flex-direction:column;align-items:${mine ? 'flex-end' : 'flex-start'};margin:10px 0">
    <div style="font-size:12px;color:var(--c-muted);margin:0 6px 3px">${mine ? 'Eu 我' : esc(scene.who)}</div>
    <div style="max-width:86%;padding:12px 14px;border-radius:16px;line-height:1.5;
      ${mine
        ? 'background:var(--pv-brand);color:#fff;border-bottom-right-radius:4px'
        : 'background:var(--c-surface);color:var(--c-ink);border:1px solid var(--c-border);border-bottom-left-radius:4px'}">
      <div style="font-size:17px">${esc(m.pt)}
        <button class="pv-mini-audio" data-speak="${i}" aria-label="朗读" style="font-size:16px">🔊</button>
      </div>
      <div style="font-size:14px;${mine ? 'opacity:.88' : 'color:var(--c-ink-secondary)'}">${esc(m.cn)}</div>
    </div>
  </div>`;
}

function renderDialogue() {
  const total = scene.rounds.length;
  const pct = Math.round((phase === 'done' ? total : roundIdx) / total * 100);
  let action = '';

  if (phase === 'pick') {
    const r = scene.rounds[roundIdx];
    const opts = shuffle(r.options.map((o, i) => ({ ...o, i })));
    action = `
      <p class="pv-sub" style="text-align:left;margin:14px 0 8px">Como respondes? 你怎么回复？</p>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${opts.map(o => `
          <button class="pv-option" data-opt="${o.i}" style="text-align:left;padding:14px 16px">
            <div style="font-size:16px">${esc(o.pt)}</div>
            <div style="font-size:13px;color:var(--c-muted);margin-top:2px">（${esc(o.cn)}）</div>
          </button>`).join('')}
      </div>
      <button class="btn btn--ghost btn--block" id="sp-free-toggle" style="margin-top:12px">✍️ 自己写一句</button>
      <div id="sp-free" style="display:none;margin-top:10px">
        <div class="pv-input-row">
          <input class="pv-input" id="sp-input" type="text" autocomplete="off" autocapitalize="none"
                 autocorrect="off" spellcheck="false" placeholder="Escreve a tua resposta… 用葡语回复">
          <button class="btn btn--primary" id="sp-send" style="flex:0 0 auto">发送</button>
        </div>
        <p class="pv-sub" style="text-align:left;margin:8px 0 0;font-size:13px">包含关键词就算通过，不计重音和大小写。</p>
      </div>`;
  } else if (phase === 'feedback') {
    const f = lastFeedback;
    action = `
      <div class="pv-feedback ${f.good ? 'is-right' : 'is-wrong'}" style="margin-top:16px">
        <div class="pv-feedback__title">${f.good ? '✓ 这样说很自然' : '△ 可以更好'}</div>
        <div style="color:var(--c-ink-secondary);line-height:1.6">${esc(f.text)}</div>
        <div style="margin-top:10px;color:var(--c-ink-secondary)">参考句：
          <b style="color:var(--c-ink)">${esc(f.ref.pt)}</b>
          <button class="pv-mini-audio" id="sp-ref-speak" aria-label="朗读参考句">🔊</button>
          <div style="font-size:14px">（${esc(f.ref.cn)}）</div>
        </div>
        <button class="btn btn--primary btn--block" id="sp-next" style="margin-top:14px">
          ${roundIdx + 1 >= total ? '完成场景' : '下一轮 →'}</button>
      </div>`;
  } else { // done
    const msg = goodCount === total ? '全程都很自然，可以去实地试试了！🎉'
      : goodCount >= total * 0.6 ? '聊得很顺，再练一遍会更稳。'
      : '没关系，把参考句读出声，再来一遍。';
    action = `
      <div class="card pv-card pv-result" style="margin-top:16px">
        <div class="pv-result__score">${goodCount} / ${total}</div>
        <p style="color:var(--c-ink-secondary);margin:6px 0 4px">「${scene.title}」完成，自然回复 ${goodCount} 轮 · 已打卡 ✓</p>
        <p class="pv-sub">${msg}</p>
        <button class="btn btn--primary btn--block" id="sp-again">再练一遍这个场景</button>
        <button class="btn btn--ghost btn--block" id="sp-list">换个场景</button>
        <button class="btn btn--ghost btn--block" onclick="router.navigate('/')">返回首页</button>
      </div>`;
  }

  $('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" id="sp-back" aria-label="返回场景列表">‹</button>
      <div><h1>${scene.icon} ${scene.title}</h1><p><i>${scene.ptTitle}</i> · ${scene.level} · 第 ${Math.min(roundIdx + 1, total)} / ${total} 轮</p></div>
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回首页">⌂</button>
    </header>
    <div class="pv-progress" style="margin-top:0"><div style="width:${pct}%"></div></div>
    <div id="sp-chat">${history.map(bubbleHtml).join('')}</div>
    <div id="sp-action">${action}</div>
  </div>`;

  $('sp-back').onclick = () => render();
  document.querySelectorAll('[data-speak]').forEach(b => b.onclick = () => speak(history[+b.dataset.speak].pt));

  if (phase === 'pick') {
    const r = scene.rounds[roundIdx];
    document.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => pickOption(r.options[+b.dataset.opt]));
    $('sp-free-toggle').onclick = () => {
      const box = $('sp-free');
      box.style.display = box.style.display === 'none' ? 'block' : 'none';
      if (box.style.display === 'block') $('sp-input').focus();
    };
    $('sp-send').onclick = sendFree;
    $('sp-input').addEventListener('keydown', e => { if (e.key === 'Enter') sendFree(); });
    speak(r.them.pt); // 对方这句自动朗读一遍
  } else if (phase === 'feedback') {
    $('sp-ref-speak').onclick = () => speak(lastFeedback.ref.pt);
    $('sp-next').onclick = nextRound;
    $('sp-next').focus();
  } else {
    $('sp-again').onclick = () => startScene(scene.id);
    $('sp-list').onclick = () => render();
  }
  // 滚到最新一条
  const chat = $('sp-chat');
  if (chat?.lastElementChild) chat.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function pickOption(opt) {
  history.push({ who: 'me', pt: opt.pt, cn: opt.cn });
  if (opt.good) goodCount += 1;
  lastFeedback = { good: opt.good, text: opt.fb, ref: refOf(scene.rounds[roundIdx]) };
  phase = 'feedback';
  renderDialogue();
}

function sendFree() {
  const input = $('sp-input');
  const val = input.value.trim();
  if (!val) { input.focus(); return; }
  const r = scene.rounds[roundIdx];
  const ok = r.keys.some(k => norm(val).includes(norm(k)));
  history.push({ who: 'me', pt: val, cn: '（你自己写的句子）' });
  if (ok) goodCount += 1;
  lastFeedback = {
    good: ok,
    text: ok ? '包含关键词，意思传达到了。跟参考句对照一下，看看有没有更自然的说法。'
             : '没抓到这轮的关键词，对方可能听不懂。看看参考句，读出声记一下。',
    ref: refOf(r),
  };
  phase = 'feedback';
  renderDialogue();
}

function nextRound() {
  roundIdx += 1;
  if (roundIdx >= scene.rounds.length) {
    phase = 'done';
    store.updateStreak();
  } else {
    phase = 'pick';
    pushThem();
  }
  renderDialogue();
}
