document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');

    // ローカルストレージからTODOを読み込む
    let todos = JSON.parse(localStorage.getItem('secretGardenTodos')) || [
        { id: '1', text: '薔薇に水をあげる', completed: true },
        { id: '2', text: '新しいお茶会のお菓子を買う', completed: false }
    ];

    // 初期描画
    renderTodos();

    // 背景に舞う花びらを生成
    createPetals();

    // フォーム送信時の処理
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text !== '') {
            addTodo(text);
            todoInput.value = '';
            todoInput.focus();
        }
    });

    // TODOを追加する関数
    function addTodo(text) {
        const newTodo = {
            id: Date.now().toString(),
            text: text,
            completed: false
        };
        todos.push(newTodo);
        saveTodos();
        
        // DOMに追加
        const li = createTodoElement(newTodo);
        todoList.prepend(li); // 新しいものを上に追加
    }

    // TODO要素(LI)を生成する関数
    function createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        li.innerHTML = `
            <div class="todo-content" onclick="toggleTodo('${todo.id}')" role="button" tabindex="0">
                <div class="checkbox-custom"></div>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
            </div>
            <button class="delete-btn" onclick="deleteTodo('${todo.id}', this)" aria-label="削除" title="削除">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        `;
        return li;
    }

    // 全TODOを描画する関数
    function renderTodos() {
        todoList.innerHTML = '';
        // 完了したものは下へ、未完了は上へ並び替えると使いやすいが、今回は追加順で保持
        todos.forEach(todo => {
            const li = createTodoElement(todo);
            // 最初に追加されたものを上にするか下にするか。今回は配列通りに追加
            todoList.prepend(li);
        });
    }

    // TODOの完了状態を切り替える関数（グローバルスコープ）
    window.toggleTodo = function(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            
            // DOMのクラスをトグル
            const item = document.querySelector(`li[data-id="${id}"]`);
            if (item) {
                // パーティクルエフェクトのようなものを追加することも可能
                if (todo.completed) {
                    createSparkles(item); // 完了時に少し光らせるエフェクト
                }
                item.classList.toggle('completed');
            }
        }
    }

    // TODOを削除する関数（グローバルスコープ）
    window.deleteTodo = function(id, btnElement) {
        const item = btnElement.closest('.todo-item');
        
        // 削除確認なしで、ふわりと消えるアニメーション
        item.classList.add('fall');
        
        // アニメーション完了後にDOMから削除し、配列からも削除
        item.addEventListener('animationend', () => {
            todos = todos.filter(t => t.id !== id);
            saveTodos();
            item.remove();
        });
    }

    // Local Storageに保存
    function saveTodos() {
        localStorage.setItem('secretGardenTodos', JSON.stringify(todos));
    }

    // XSS対策のHTMLエスケープ
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // 背景に舞う花びらエフェクトを生成する関数
    function createPetals() {
        const container = document.getElementById('petals-container');
        if (!container) return;
        
        const petalCount = 8; // 同時に舞う花びらの数
        
        for (let i = 0; i < petalCount; i++) {
            createSinglePetal(container, i);
        }
    }

    function createSinglePetal(container, i) {
        const petal = document.createElement('div');
        petal.classList.add('petal');
        
        // ランダムなプロパティを設定
        const left = Math.random() * 100;
        const width = 8 + Math.random() * 12;
        const height = width + Math.random() * 5;
        const duration = 8 + Math.random() * 12;
        const delay = Math.random() * 10;
        
        // 落下先と回転角度
        const xEnd = (Math.random() * 200) - 100 + 'px';
        const rEnd = (Math.random() * 720) + 'deg';

        petal.style.left = `${left}vw`;
        petal.style.width = `${width}px`;
        petal.style.height = `${height}px`;
        petal.style.animationDuration = `${duration}s`;
        petal.style.animationDelay = `${delay}s`;
        
        // カスタムプロパティとして終点を設定
        petal.style.setProperty('--x-end', xEnd);
        petal.style.setProperty('--r-end', rEnd);
        
        container.appendChild(petal);
    }

    // タスク完了時のキラキラエフェクト
    function createSparkles(element) {
        for (let i = 0; i < 3; i++) {
            const sparkle = document.createElement('div');
            sparkle.style.position = 'absolute';
            sparkle.style.width = '6px';
            sparkle.style.height = '6px';
            sparkle.style.backgroundColor = '#FFF';
            sparkle.style.borderRadius = '50%';
            sparkle.style.boxShadow = '0 0 10px 2px #FFC0CB';
            sparkle.style.pointerEvents = 'none';
            sparkle.style.zIndex = '100';
            
            // ボタンやテキストの近くに表示
            const rect = element.getBoundingClientRect();
            sparkle.style.left = (Math.random() * 50) + 'px';
            sparkle.style.top = (Math.random() * rect.height) + 'px';
            
            // アニメーション設定
            sparkle.style.transition = 'all 0.5s ease-out';
            sparkle.style.transform = 'scale(0) rotate(0deg)';
            
            element.appendChild(sparkle);
            
            // 実行
            setTimeout(() => {
                sparkle.style.transform = `scale(1.5) translate(${Math.random()*20-10}px, ${Math.random()*20-10}px)`;
                sparkle.style.opacity = '0';
            }, 10);
            
            // クリーンアップ
            setTimeout(() => {
                if(sparkle.parentNode) sparkle.remove();
            }, 600);
        }
    }
});
