//================================================================
//	XlstHtml グローバルオブジェクト
//================================================================
(function( _window ) {
	// コンテナオブジェクトを複数作成しないようにする
	if( _window.XlstHtml )	return;
		_window.XlstHtml = {};
		// 接頭語に _window をつけたくないので、コンテナ名の変数を作成し代入
		var	XlstHtml = _window.XlstHtml;
		XlstHtml.Class = function() {
			var	len = arguments.length;
			var	P = arguments[0];
			var	F = arguments[len-1];

			var	C = typeof F.initialize == "function" ?
				F.initialize :
				function(){ P.prototype.initialize.apply(this, arguments); };

			if (len > 1) {
				var	newArgs = [C, P].concat(
						Array.prototype.slice.call(arguments).slice(1, len-1), F);
				XlstHtml.inherit.apply(null, newArgs);
			} else {
				C.prototype = F;
			}
			return C;
		};

		/**
		 * Function: XlstHtml.inherit
		 *
		 * Parameters:
		 * C - {Object} 継承したクラス
		 * P - {Object} スーパークラスから継承します
		 *
		 * 必須CとPのパラメータに加えて、任意の数のオブジェクトを
		 * 渡すことで、Cを拡張できます。
		 */
		XlstHtml.inherit = function(C, P) {
			var	F = function() {};
			F.prototype = P.prototype;
			C.prototype = new F;
			var	i, l, o;
			for(i=2, l=arguments.length; i<l; i++) {
				o = arguments[i];
				if(typeof o === "function") {
					o = o.prototype;
				}
				XlstHtml.Util.extend(C.prototype, o);
			}
		};

		/**
		 * 生成オブジェクトに（クラス）型オブジェクトのすべてのプロパティをコピー
		 * します。生成オブジェクトに渡された変更します。undefined に設定されている
		 * （クラス）型オブジェクト上の任意のプロパティには、生成オブジェクトに
		 * （再）設定されません。
		 *
		 * Parameters:
		 * destination - {Object} 生成されるオブジェクト
		 * source - {Object} （クラス）型オブジェクトにプロパティを設定します
		 *
		 * Returns:
		 * {Object} 生成オブジェクト
		 */
		XlstHtml.Util = XlstHtml.Util || {};
		XlstHtml.Util.extend = function(destination, source) {
			destination = destination || {};
			if (source) {
				for (var	property in source) {
					var	value = source[property];
					if (value !== undefined) {
						destination[property] = value;
					}
				}

				/**
				 * オブジェクトの繰り返し処理を行う場合、
				 *	IEはのtoStringプロパティが含まれていません。型オブジェクトは、
				 *	toStringプロパティを持っているか、明示的に確認してください。
				 */

				/*
				 * FF/ Windowsの<2.0.0.13レポート"WrappedNativeプロトタイプオブジェクト
				 * の不正な操作"は型オブジェクトがwindow.Eventのインスタンスである場合
				 * hawOwnPropertyを呼び出します。
				 */

				var	sourceIsEvt = typeof window.Event == "function"
								  && source instanceof window.Event;

				if (!sourceIsEvt
				   && source.hasOwnProperty && source.hasOwnProperty("toString")) {
					destination.toString = source.toString;
				}
			}
			return destination;
		};
}(window));
