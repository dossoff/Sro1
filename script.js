const tabButtons = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.tab-panel');
    tabButtons.forEach(button => {
      button.addEventListener('click', () => {
        tabButtons.forEach(item => item.classList.toggle('active', item === button));
        panels.forEach(panel => panel.classList.toggle('active', panel.id === button.dataset.tab));
      });
    });

    const cards = [...document.querySelectorAll('.task-card')];
    const checked = new Map();

    function normalize(value) {
      return String(value ?? '').toLowerCase().trim().replace(/[ё]/g, 'е').replace(/\s+/g, ' ');
    }

    function getUserAnswer(card) {
      const type = card.dataset.type;
      if (type === 'choice') {
        const selected = card.querySelector('input[type="radio"]:checked');
        return selected ? selected.value : '';
      }
      const input = card.querySelector('.answer-input');
      return input ? input.value : '';
    }

    function isCorrect(card, answer) {
      const type = card.dataset.type;
      const accepted = card.dataset.answer.split('|').map(normalize);
      if (type === 'number') return answer !== '' && Number(answer) === Number(accepted[0]);
      if (type === 'choice') return answer === card.dataset.answer;
      if (card.dataset.task === '5') {
        const cleaned = normalize(answer).replace(/\s+/g, '').replace(/===/g, '==');
        return cleaned === 'n%2==0';
      }
      const cleanedAnswer = normalize(answer).replace(/[.,;]/g, ' ').replace(/\s+/g, ' ').trim();
      return accepted.some(item => item.replace(/[.,;]/g, ' ').replace(/\s+/g, ' ').trim() === cleanedAnswer);
    }

    function updateProgress() {
      const completed = checked.size;
      const correct = [...checked.values()].filter(Boolean).length;
      document.getElementById('progress-count').textContent = `${completed} / 10`;
      document.getElementById('score-count').textContent = correct;
      document.getElementById('progress-fill').style.width = `${completed * 10}%`;
    }

    function checkCard(card) {
      const answer = getUserAnswer(card);
      const feedback = card.querySelector('.feedback');
      if (answer === '') {
        feedback.textContent = 'Сначала выберите или введите ответ.';
        feedback.className = 'feedback bad';
        return;
      }
      const result = isCorrect(card, answer);
      checked.set(card.dataset.task, result);
      card.classList.toggle('correct', result);
      card.classList.toggle('incorrect', !result);
      feedback.className = result ? 'feedback good' : 'feedback bad';
      feedback.textContent = result ? 'Верно! Отличная работа.' : 'Пока неверно. Посмотрите подсказку и попробуйте ещё раз.';
      updateProgress();
    }

    cards.forEach(card => card.querySelector('.check-btn').addEventListener('click', () => checkCard(card)));
    document.getElementById('check-all').addEventListener('click', () => cards.forEach(checkCard));
    document.getElementById('reset-all').addEventListener('click', () => {
      cards.forEach(card => {
        card.querySelectorAll('input').forEach(input => {
          if (input.type === 'radio') input.checked = false;
          else input.value = '';
        });
        card.classList.remove('correct', 'incorrect');
        const feedback = card.querySelector('.feedback');
        feedback.textContent = '';
        feedback.className = 'feedback';
      });
      checked.clear();
      updateProgress();
    });
