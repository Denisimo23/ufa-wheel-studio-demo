'use strict';

const garageTariffs = Object.freeze({
  mount: {name: 'Сезонная замена колёс', price: 2200, unit: 'за комплект'},
  store: {name: 'Хранение комплекта', price: 4000, unit: 'за сезон'}
});

function garageSelection(rawService, rawSize, rawSeason) {
  const service = ['mount','store','both'].includes(rawService) ? rawService : 'mount';
  const size = ['17','18','19','20','21','22'].includes(rawSize) ? rawSize : '';
  const season = ({summer:'летний',winter:'зимний'})[rawSeason] || '';
  const lines = service === 'both' ? [garageTariffs.mount,garageTariffs.store] : [garageTariffs[service]];
  const sizeText = size ? 'Диаметр дисков: R' + size + '.' : 'Размер дисков пока не знаю.';
  const seasonal = service !== 'mount' && season ? ' На хранение — ' + season + ' комплект.' : '';
  const opening = {
    mount:'Нужна сезонная замена колёс.',
    store:'Хочу оставить комплект колёс на сезон.',
    both:'Нужна сезонная замена колёс и хранение снятого комплекта.'
  }[service];
  const request = 'Здравствуйте. ' + opening + ' ' + sizeText + seasonal + ' Подскажите, сколько это будет стоить и когда можно подъехать?';
  return {service,size,lines,request};
}

if (typeof module !== 'undefined' && module.exports) module.exports = {garageSelection};
if (typeof document !== 'undefined') {
  const tool = document.querySelector('.calc-tool');
  const chosen = name => tool.querySelector('input[name="'+name+'"]:checked').value;
  const byId = id => document.getElementById(id);
  const number = new Intl.NumberFormat('ru-RU');
  const query = new URLSearchParams(location.search).get('service');
  if (['mount','store','both'].includes(query)) tool.querySelector('input[name="service"][value="'+query+'"]').checked = true;
  let previousState = '';
  function update() {
    const {service,size,lines,request} = garageSelection(chosen('service'),chosen('size'),chosen('season'));
    byId('storage-season').hidden = service === 'mount';
    byId('gauge-value').textContent = size ? 'R'+size : '—';
    byId('rim-glyph').style.setProperty('--rim-scale', size ? (0.95+(Number(size)-17)*.037).toFixed(3) : '1');
    byId('request-text').value = request;
    byId('copy-status').textContent = '';
    if (previousState !== service) {
      const blocks = lines.map(item => {
        const node = document.createElement('div'); node.className = 'calc-line';
        const label = document.createElement('p'); label.textContent = item.name;
        const price = document.createElement('strong'); price.textContent = 'от '+number.format(item.price)+' ₽';
        const unit = document.createElement('small'); unit.textContent = item.unit;
        node.append(label, price, unit); return node;
      });
      byId('calc-lines').replaceChildren(...blocks);
      byId('calc-caveat').textContent = service === 'both'
        ? 'Это две отдельные услуги. Общую стоимость для вашего автомобиля подтвердит мастер.'
        : 'Это стартовая цена. Стоимость именно для вашего комплекта подтвердит мастер.';
      previousState = service;
    }
  }
  tool.addEventListener('change', update);
  byId('calc-copy').addEventListener('click', async () => {
    const message = byId('request-text');
    const text = message.value;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw Error();
      await navigator.clipboard.writeText(text);
      if (text === message.value) byId('copy-status').textContent = 'Запрос скопирован. Его можно вставить в переписку.';
    } catch {
      byId('request-details').open = true;
      message.focus(); message.select();
      byId('copy-status').textContent = 'Выделил текст ниже. Выберите «Копировать» в меню устройства.';
    }
  });
  update();
  tool.hidden = false;
}
