//-------------------------------------------------------------------------
//
//	名称	(サーバ側)ファイルを読み込む
//	書式	httpRequest ( data, method, fname, async, eventHandler )
//				data		:	GET の場合は null, POST の場合は送信データ
//				method		:	’GET’／’POST’
//				fname		:	ファイル名
//				responseType:	プロパティで、サーバーに期待する応答の
//								種類を変更することができます。
//								設定可能な値は空文字列 (既定),
//								"arraybuffer", "blob", "document",
//								"json", "text" です。
//								response プロパティにはエンティティ
//								の本体が responseType に応じて 
//								ArrayBuffer, Blob, Document, JSON
//								または文字列で格納されます。
//				async		:	true:非同期実行 , false:同期実行
//								デフォルトは true
//				eventHandler:	読み込みが正常に行われた場合に、読み込んだ
//								テキストを処理するためのイベントハンドラを
//								設定します。
//					eventHandler( xhr, url, param )
//	機能	このメソッドは、非同期／同期 実行です。
//			fname で指定されたファイルの内容を読み込み、
//			読み込みが成功したら、eventHandler で処理を行います。
//
//	[XMLHttpRequest]
//		プロパティ			説明
//	--------------------------------------------------------
//		onreadystatechange	readyState が変化するたびに呼び出されるイベントを
//							表す
//		readyState			XMLHttpRequestオブジェクトの状態を表す
//			# 	値	状態			詳細
//			# --------------------------------------------------------------
//			# 	0	uninitialized	初期化がおこなわれていない
//			# 	1	loading			sendメソッドでデータが送られていない
//			# 	2	loaded			sendメソッドは実行されているが応答が
//			#						まだ無い
//			# 	3	interactive		応答を受信している途中
//			# 	4	complete		全てのデータを受信済み
//
//		responseText		返されたテキストを表す
//		responseXML			返されたXMLドキュメントを表す
//		status				HTTPステータスコードを表す
//			#					値	状態
//			#				  ----------------------
//			#					200	OK
//			#					401	Unauthorized
//			#					403	Forbidden
//			#					404	Not Found
//			#					500	Internal Server Error
//
//		statusText			HTTPステータスの詳細メッセージを表す
//
//-------------------------------------------------------------------------
function httpRequest_standard( data, method, fname, in_parameter, func, param ) {
	var XMLHttpFactories = [
		  function () {return new XMLHttpRequest();}
		, function () {return new ActiveXObject("Msxml2.XMLHTTP.6.0");}
		, function () {return new ActiveXObject("Msxml2.XMLHTTP.3.0");}
		, function () {return new ActiveXObject("Msxml3.XMLHTTP");}
		, function () {return new ActiveXObject("Microsoft.XMLHTTP");}
	];
	var xhr = null;
	for(var	idx=0;idx<XMLHttpFactories.length && !xhr;idx++) {
		try {
			xhr = XMLHttpFactories[idx]();
		} catch (e) {
			console.log("[httpRequest.js] " + e)
		}
	}
	if(!in_parameter) in_parameter = {};

	xhr.complete_callback_parameter = param;
	xhr.complete_callback_func = func;

	//openメソッドでXMLファイルを開く
	if( in_parameter.async === null || in_parameter.async === undefined ) {
		if(!in_parameter.async) {
			console.log("[httpRequest.js] "
				+ "同期/非同期の指定がありません。『非同期』で処理を行います。")
		}
		in_parameter.async = true;
	}
	xhr.open( method, fname, in_parameter.async );

	if( in_parameter.async ) {
	// 非同期
		//無名functionによるイベント処理
		xhr.addEventListener('readystatechange', function(event) {
			if( xhr.readyState == 4 &&
				( ( xhr.status >= 200 && xhr.status < 300 ) || xhr.status == 304	/*http:*/
				 || xhr.status == 0													/*file:*/
				) ){
				try {
					xhr.complete_callback_func(
						  xhr, fname
						, xhr.complete_callback_parameter );
				}catch (e) {
					console.log("[httpRequest.js] " + e)
				}
			}
		});
		xhr.addEventListener('error',  function(event) {
			console.log("[httpRequest.js] error : " + event.type);
		});
		if(in_parameter.responseType) xhr.responseType = in_parameter.responseType;
		xhr.send(data);	//データの送信
	} else {
	// 同期
// 2018/08/24 COMMENT START [ユーザー体験に対して好ましくない影響があるため、
// メインスレッドでの同期 XMLHttpRequest は推奨されません。
// 詳しくは http://xhr.spec.whatwg.org/ を参照してください。]
// →	この xmlHttp.open("GET", "resource/file.csv", true); の部分のfalseをtrueに変えるだけ！
// 		これで『同期』から『非同期』になりました。
		xhr.send(data);	//データの送信
// 2018/08/24 COMMENTEND
		xhr.complete_callback_func(
			  xhr, fname
			, xhr.complete_callback_parameter );
	}
}
function httpRequest_local_ie( data, method, fname, in_parameter, func, param ) {
// ローカルマシンでの IE 専用
	// ただのファイル読み込み
	var xhr = new ActiveXObject("Microsoft.XMLHTTP");
//	xhr.complete_callback_parameter = param;	//	ie は ここでエラーが発生するセキュリティが
//	xhr.complete_callback_func = func;		//	高いためか？プロパティを作成できない。
	if(!in_parameter) in_parameter = {};
	xhr.open( method, fname, in_parameter.async );
	xhr.send( data );	//データの送信
	xml_doc = xhr.responseXML;
	xml_doc.load( fname );
	var	str = xhr.getAllResponseHeaders();
	func( xhr, fname, param );
	return xhr;
}
function httpRequest( data, method, fname, in_parameter, func, param ) {
	if( !fname.match( /(http:|https:)/i ) &&
		window.navigator.userAgent.match( /(msie|trident)/i ) ) {
		return httpRequest_local_ie( data, method, fname, in_parameter, func, param );
	} else	return httpRequest_standard( data, method, fname, in_parameter, func, param );
}
