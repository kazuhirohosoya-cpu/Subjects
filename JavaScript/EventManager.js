//-------------------------------------------------------------------------
//
//	名称	イベント登録
//	書式	addListener( element, type, func )
//				element	:	DOM オブジェクト
//				type	:	対象とするイベントの種類を表す文字列
//				func	:	EventListener インタフェースを実装する
//							JavaScript の関数
//	機能	オブジェクトにイベントを登録します。
//			IE11より古いものはattachEvent
//			IE11, FireFox, Google ChromeはaddEventListenerを使用
//
//			apply_this は [Function​.prototype​.bind()]を利用すれば不要かも
//
//-------------------------------------------------------------------------
var	addListener = document.addEventListener ?
	function(element,type,func){element.addEventListener(type,func,false);} :
	function(element,type,func){element.attachEvent('on'+type,func);};

//-------------------------------------------------------------------------
//
//	名称	イベント削除
//	書式	removeListener( element, type, func )
//	機能	オブジェクトに登録されているイベントを削除します。
//			IE11より古いものはdetachEvent
//			IE11, FireFox, Google ChromeはremoveEventListenerを使用
//
//-------------------------------------------------------------------------
var	removeListener = document.removeEventListener ?
	function(element,type,func){element.removeEventListener(type,func,false);} :
	function(element,type,func){element.detachEvent   ('on'+type,func);};
//-------------------------------------------------------------------------
//
//	オブジェクト	イベントマネージャ
//					オブジェクトはグローバルに作成します。
//
//	名称	登録(パラメータ付き)
//	書式	EventManager.addListener( element, type, apply_this, func, param )
//				element	:	addListener() と同じ
//				type	:	addListener() と同じ
//				func	:	func( event, element, param ) の方を持つ関数
//				param	:	任意型のパラメータ
//							ex) "hogehoge"
//								123456789
//								["hello", 2016]
//								{hoge:"hello", fuga:2016}
//	機能	イベント・ハンドラの関数に任意型のパラメータを渡すことができる
//			イベントを登録します。
//
//	名称	デリゲート登録(パラメータ付き)
//	書式	addDelegateListener( element, type, apply_this, func, param, selector )
//	機能	selector を 省略、或いは false にすると、通常の addListener() と全く同じです。
//			「委譲」イベント自体はelementに、発火点はselectorにすることで、
//			selectorの要素が書き換わっても、バブリングフェーズでイベントを
//			キャッチするのは element なので、イベントが動きます。
//			また、このように委譲することで、elementの中に
//			selectorが大量にあっても、イベントセットはelementの1つだけになり、
//			パフォーマンス的にも優れています。
//
//	名称	スロットル登録(パラメータ付き)
//	書式	addThrottleListener( element, type, apply_this, func, param )
//	機能	連続して大量に繰り返される処理を一定感覚で間引くものです。
//			よく使われるのはscrollイベントです。
//			スクロールイベントをすべてハンドリングすると処理回数が
//			多くなり、場合によってはスクロールがもっさりしてしまい
//			ます。それを防ぎます。
//		+--↓- [throttle] ----------------------------↓--
//		|	export function throttle(fn, delay) {
//		|	  let timerId;
//		|	  let lastExecTime = 0;
//		|	  return () => {
//		|	    const context = this;
//		|	    const args = arguments;
//		|	    let elapsedTime = performance.now() - lastExecTime;
//		|	    const execute = () => {
//		|	      fn.apply(context, args);
//		|	      lastExecTime = performance.now();
//		|	    }
//		|	    if (!timerId) {
//		|	      execute();
//		|	    }
//		|	    if (timerId) {
//		|	      clearTimeout(timerId);
//		|	    }
//		|	    if (elapsedTime > delay) {
//		|	      execute();
//		|	    } else {
//		|	      timerId = setTimeout(execute, delay);
//		|	    }
//		|	  }
//		|	}
//		+--↑- [debounce] ----------------------------↑--
//
//	名称	デバウンス登録(パラメータ付き)
//	書式	addDebounceListener( element, type, func, param )
//	機能	連続して大量に繰り返される処理が指定時間内に何度発生しても
//			最後の1回だけ実行するものです。
//			よく使われるのはresizeイベントです。
//			「ウインドウサイズが変わったときに要素のサイズを変える」
//			みたいなケースってあります。その時、ウインドウの端っこを
//			つまんでぐりぐりとドラッグするイベントを全て取得しても
//			意味がありません。マウスから手を話しresizeが完了したときの
//			イベントをとれば十分です。
//		+--↓- [debounce] ----------------------------↓--
//		|	export function debounce(fn, interval) {
//		|	  let timerId;
//		|	  return () => {
//		|	    clearTimeout(timerId);
//		|	    const context = this;
//		|	    const args = arguments;
//		|	    timerId = setTimeout(() => {
//		|	      fn.apply(context, args);
//		|	    }, interval);
//		|	  }
//		|	}
//		+--↑- [debounce] ----------------------------↑--
//
//	名称	削除
//	書式	EventManager.removeListener( element, type, apply_this, func )
//				パラメータは removeListener() と同じです。
//	機能	EventManager.addListener()の登録を削除します。
//
//-------------------------------------------------------------------------
(function( _window ) {
	if( _window.EventManager )	return;
	_window.EventManager = {
		addListener : function ( element, type, apply_this, func, param ){
			var	listeners = this._getListeners( type );
			var	idx=0,len=listeners.length;
			for(idx=0;idx<len;idx++) {
				var	ev = listeners[idx];
				if( element === ev.element ) break;
			}
			//未登録の場合は addListener 登録
			if( idx==len ) {
				_window.addListener( element, type, this._listener );
			}
			// イベント パラメータの登録
			listeners.push({element:element, context:apply_this, func:func, param:param});
//			//未登録の場合は addListener 登録
//			var	regst = true;
//			if( idx==len ) addListener( element, type, this._listener );
//			else {
//				// イベント パラメータの登録
//				if( listeners[idx].element !== element ||
//					listeners[idx].func    !== func    ||
//					listeners[idx].param   !== param   ) {
//				// 重複登録はしない
//					regst = false;
//				}
//			}
//			if( regst == true )	listeners.push({ element:element, func:func, param:param});
		},
		//デリゲート登録
		__elementCoordinates : function ( element ){
			var	offsetLeft = 0, offsetTop = 0;
			var	elm_top = element;
			while( elm_top != document.body ) {
				offsetLeft += elm_top.offsetLeft >> 0;
				offsetTop += elm_top.offsetTop >> 0;
				var	pos = window.getComputedStyle(elm_top, null)["position"];
				if( !pos || !pos.match(/relative/) )	break;
				elm_top = elm_top.parentNode;
			}
			return { x1:offsetLeft,y1:offsetTop,x2:offsetLeft+element.offsetWidth,y2:offsetTop +element.offsetHeight};
		},
		addDelegateListener : function ( element, type, apply_this, func, param, selector ){
			var	listeners = this._getListeners( type );
			var	idx=0,len=listeners.length;
			for(idx=0;idx<len;idx++) {
				var	ev = listeners[idx];
				if( element === ev.element ) break;
			}
			//未登録の場合は addListener 登録
			if( idx==len ) {
				_window.addListener( element, type, this._listener );
			}
			// イベント パラメータの登録
			listeners.push({element:element, context:apply_this, func:func, param:param, selector:selector});
		},
		//スロットル登録
		addThrottleListener : function ( element, type, apply_this, func, delay, param ){
			if(delay) {
				if(!Number.isInteger(delay)) {
					console.log("EventManager[addThrottleListener] : warning : parameter delay is not a number [delay : " + delay + "]");
					delay = 0;
				}
				if(delay < 0) {
					console.log("EventManager[addThrottleListener] : warning : parameter delay must be a positive [delay : " + delay + "]");
					delay = 0;
				}
			}
			var	listeners = this._getListeners( type );
			var	idx=0,len=listeners.length;
			for(idx=0;idx<len;idx++) {
				var	ev = listeners[idx];
				if( element === ev.element ) break;
			}
			//未登録の場合は addListener 登録
			if( idx==len ) {
				_window.addListener( element, type, this._listener );
			}
			// イベント パラメータの登録
			listeners.push({element:element, context:apply_this, func:func, param:param, throttle:delay});
		},
		//デバウンス登録
		addDebounceListener : function ( element, type, apply_this, func, interval, param ){
			if(interval) {
				if(!Number.isInteger(interval)) {
					console.log("EventManager[addDebounceListener] : warning : parameter interval is not a number [interval : " + interval + "]");
					interval = 0;
				}
				if(interval < 0) {
					console.log("EventManager[addDebounceListener] : warning : parameter interval must be a positive [interval : " + interval + "]");
					interval = 0;
				}
			}
			var	listeners = this._getListeners( type );
			var	idx=0,len=listeners.length;
			for(idx=0;idx<len;idx++) {
				var	ev = listeners[idx];
				if( element === ev.element ) break;
			}
			//未登録の場合は addListener 登録
			if( idx==len ) {
				_window.addListener( element, type, this._listener );
			}
			// イベント パラメータの登録
			listeners.push({element:element, context:apply_this, func:func, param:param, debounce:interval});
		},
		removeListener : function ( element/*null:未指定*/, type/*null:未指定*/, func/*null:未指定*/ ){
			for( var ltype in this._listenersMap ) {
				// 削除イベントの種類が指定されて、且つ異なるMapの場合は次のMapへ
				if(type && type != ltype) continue;
				for(var	idx=0;idx<this._listenersMap[ltype].length;idx++) {
					var	ev = this._listenersMap[ltype][idx];
					if( ( ! element || ( element && element === ev.element ) ) &&
						( ! func    || (    func &&    func === ev.func    ) ) ) {
						this._delListeners( ltype, idx );
						idx--;	// idxを配列から削除すると、
								// 次の配列の要素が詰まるので、同じidxを処理する

						var	ele = ev.element;
						// 直前で配列を削除しているので、サイズが変わる。
						// 削除後の削除対象配列を直接参照
						var	ilen=this._listenersMap[ltype].length;
						for(var	ii=0;ii<ilen;ii++) {
							// 削除したばかりの同じ type + element の登録がある
							// 別な funcの登録がある
							if( ele === ev.element ) break;
						}
						if( ii>=ilen ) {
						// element の登録が全て無くなった
							// イベント削除
							_window.removeListener( ev.element, ltype, this._listener );
						}
					}
				}
				// 削除指定のイベントの種類の処理を完了した
				if(type && type == ltype) break;
			}
		},
		_listener : function ( event ){
			var	listeners = EventManager._getListeners( event.type );
			for(var	idx=0,len=listeners.length;idx<len;idx++) {
				var	ev = listeners[idx];
				if( this === ev.element ) {
					if( typeof ev.func === 'function' ) {
						//user functionに障害があっても、処理は継続できるように try catch で囲む
						if(ev.throttle) {
							if(!ev.timerId && ev.timerId!=0) ev.timerId = 0;
							if(!ev.lastExecTime && ev.lastExecTime!=0) ev.lastExecTime = 0;
							if(!ev.context) ev.context = this;
							var execute = function() {
								try{
									ev.func.call(ev.context, event, ev.element, ev.param);
								}catch(e){
									console.log("EventManager[_listener] : warning : user throttle function error : " + e);
								}
								ev.lastExecTime = performance.now();
							};
							if (!ev.timerId) {
								execute();
							}
							if (ev.timerId) {
								clearTimeout(ev.timerId);
							}
							let elapsedTime = performance.now() - ev.lastExecTime;
							if (elapsedTime > ev.throttle) {
								execute();
							} else {
								ev.timerId = setTimeout(execute, ev.throttle);
							}
						}else
						if(ev.debounce) {
							if(!ev.timerId && ev.timerId!=0) ev.timerId = 0;
							if(!ev.context) ev.context = this;
							clearTimeout(ev.timerId);
							ev.timerId = setTimeout(function(){
								try{
									ev.func.call(ev.context, event, ev.element, ev.param);
								}catch(e){
									console.log("EventManager[_listener] : warning : user debounce function error : " + e);
								}
							}, ev.debounce);
						}else
						if(ev.selector) {
							var selectelms = this.querySelectorAll(ev.selector);
							for(let idx=0;idx<selectelms.length;idx++) {
								//	要素の基底座標取得
								var	coords = EventManager.__elementCoordinates( selectelms[idx] );
								//	要素内のマウス座標取得
								var	click =	(coords.x1 <= event.pageX ) && (event.pageX <= coords.x2 )
										&&	(coords.y1 <= event.pageY ) && (event.pageY <= coords.y2 );
								if(click)	{
									if(!ev.context) ev.context = this;
									try{
										ev.func.call(ev.context, event, selectelms[idx], ev.param );
									}catch(e){
										console.log("EventManager[_listener] : warning : user delegate function error : " + e);
									}
								}
							}
						}else
						{
							if(!ev.context) ev.context = this;
							try{
								ev.func.call(ev.context, event, ev.element, ev.param );
							}catch(e){
								console.log("EventManager[_listener] : warning : user function error : " + e);
							}
						}
					}
				}
			}
		},
		_getListeners: function (type) {
			if (!this.hasOwnProperty('_listenersMap'))
				this._listenersMap = {};
			return this._listenersMap[type] || (this._listenersMap[type] = []);
		},
		_delListeners: function (type, idx) {
			if( idx == 0 ) {
				this._listenersMap[type] = [].concat( this._listenersMap[type].slice( idx+1 ) );
			}else if( idx == this._listenersMap[type].length -1 ) {
				this._listenersMap[type] = [].concat( this._listenersMap[type].slice( 0, idx ) );
			}else{
				this._listenersMap[type] = [].concat( this._listenersMap[type].slice( 0, idx ), this._listenersMap[type].slice( idx+1 ) );
			}
		},
		OBJECT_NAME: "EventManager"
	};
}(window));
