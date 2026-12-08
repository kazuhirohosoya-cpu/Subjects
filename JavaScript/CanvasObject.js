'use strict';
	//-------------------------------------------------------------------------
	//
	//	名称	文字列の一括置き換え
	//	書式	String.replaceAll (s1,s2)
	//	機能	全ての文字列 s1 を s2 に置き換える
	//			通常のreplace()でも正規表現を使うことでの一括置換もできる。
	//				value.replace(/o/g, "*");
	//			https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Global_Objects/String/replace
	//
	//-------------------------------------------------------------------------
	String.prototype.replaceAll = function(s1, s2) {
		return this.split(s1).join(s2);
	};
	//-------------------------------------------------------------------------
	//
	//	名称	文字列の左に文字列を加えて桁を揃える、文字列のパディング
	//	書式	lpad (文字列の長さ) (挿入したい文字列式 (default 半角スペース))
	//	機能	桁揃えしたい対象の文字列に挿入したい文字列を充填した文字列を
	//			戻す。
	//			https://gist.github.com/891983
	//
	//-------------------------------------------------------------------------
	String.prototype.lpad = function (len, ins ) {
		if ( !ins ) ins=' ';
		return (Array(len).join(ins) + this).slice(-len);
	};
	//-------------------------------------------------------------------------
	//
	//	名称	文字列を逆に並べ替える
	//	書式	reverse (並べ替える文字列)
	//	機能	文字列を逆に並べ替えます。hoge → egoh
	//
	//-------------------------------------------------------------------------
	String.prototype.reverse = function(){
		return this.split('').reverse().join('');
	};
	//-------------------------------------------------------------------------
	//
	//	名称	数値の位取り ( 1000 --> 1,000 にする[,]カンマ編集)
	//	書式	commify (数値の位取りする数値)
	//	機能	数値の位取りをします。 ( 1000 --> 1,000 にする[,]カンマ編集)。
	//
	//	(注意)
	//			"152.toString()"は、"152."迄で1つの数値リテラルトークンとして
	//			処理され、続く"toString"が解釈出来なくなりSyntax Errorとなる。
	//			"152..toString()"と"."を2つ連続させた場合は、1つ目が小数点、
	//			2つ目がobject member operatorとして解釈されるため、正しく処理
	//			出来る。
	//
	//-------------------------------------------------------------------------
	Number.prototype.commify = function(){
		return this.toString().reverse().replace(/(\d\d\d)(?=\d)(?!\d*\.)/g,'$1,').reverse();
	};
	//-------------------------------------------------------------------------
	//
	//	名称	四捨五入
	//	書式	roundUp (数値)  (桁数)
	//	機能	四捨五入を行います。
	//			桁数(digit)の説明はroundCalc()を参照ください。
	//			例)	3.141592653589793.round(2)=3.14
	//				1.7320508.round(4)=1.7321
	//				42320.25.round(-3)=42000
	//
	//-------------------------------------------------------------------------
	Number.prototype.round = function (digit) {
		return this.roundCalc(digit, "1");
	};
	//-------------------------------------------------------------------------
	//
	//	名称	丸め処理 (round系関数) (private)
	//	書式	roundCalc (丸め処理対象の実数の数値)  (桁数)  (処理方法)
	//	機能	丸め処理とは切り捨て、四捨五入、切り上げを行います。
	//			桁数(digit)は丸め処理を行う位置を指定します。
	//				小数点の位置が0となります。
	//				左側へ -1(1の桁），-2(10の桁），-3(100の桁)・・・
	//				右側へ  1(小数第1位)，2(小数第2位)・・・
	//			処理方法(method)は 1: 四捨五入, 2: 切り上げ, 3: 切り捨て
	//			の処理を行います。
	//
	//-------------------------------------------------------------------------
	Number.prototype.roundCalc = function (digit, method) {

		if ( digit == undefined  )	digit=0;
		if ( method == undefined  )	return value;

		var	d = Number(digit)
		if ( isNaN(d) )	return value;

		var	m = Number(method)
		if ( isNaN(m) )	return value;

		var	digits = Math.pow(10, digit);
		//var	t = "1";
		//for (var	i=0;i<d;i++) {t+="0";}
		//var	digits = Number(t);

		// 四捨五入
		if ( m == 1 )	return Math.round(this * digits) / digits;
		// 切り上げ
		if ( m == 2 )	{
			var	val=this;
			if( this < 0 ) val*=-1;
			val = Math.ceil (val * digits) / digits;
			if( this < 0 ) val*=-1;
			return val;
		}
		// 切り捨て
		if ( m == 3 ) {
			var	val=this;
			if( this < 0 ) val*=-1;
			val = Math.floor(val * digits) / digits;
			if( this < 0 ) val*=-1;
			return val;
		}
		// 天井関数
		if ( m == 4 )	return Math.ceil (this * digits) / digits;
		// 床関数
		if ( m == 5 )	return Math.floor(this * digits) / digits;
		return this;
	};
	//-------------------------------------------------------------------------
	//
	//	名称	数値チェック
	//
	//-------------------------------------------------------------------------
	function isFloat(val){
		if ( typeof val == "string" ) {
			if( val !=  val.match(/[-+]?[0-9]*\.?[0-9]*/) ) return false;
			return ( isNaN(parseFloat(val)) ) ? false : true;
		}
		if ( isNaN(val) ) return false;
		var	str=String(val);
		var	trn=String(parseFloat(str));
		return (str == trn) ? true : false;
	};
	function isInt(val){
		if( !isFloat(val) ) return false;
		var	str=String(parseFloat(val));
		var	trn=String(parseInt(parseFloat(str)));
		return (str == trn) ? true : false;
	};
	//-------------------------------------------------------------------------
	//
	//	名称	配列の文字列化
	//
	//-------------------------------------------------------------------------
//	Array.prototype.toString = function() {
//		return "("+this.join(",").slice(0,-1)+")";
//	};
/******
	Array.prototype.toCoordinatesString = function() {
		var	str="";
		for(var	idx=0;idx<this.length;idx++) {
			if(idx==0)	str+="(";
			else		str+=",";
			str+=String(Math.round(this[idx]*1000)/1000);
		}
		if(this.length>0) str+=")";
		return str;
	};
	Array.prototype.toColorString = function() {
		var	str="";
		for(var	idx=0;idx<this.length;idx++) {
			if(idx==0)	str+="(";
			else		str+=",";
			if(idx==3)	str+=Math.round(this[idx]*100)/100;
			else		str+=Math.round(this[idx]);
		}
		if(this.length>0) str+=")";
		return str;
	};
*****/
	var	Array_prototype_toCoordinatesString = function(this_) {
		var	str="";
		for(var	idx=0;idx<this_.length;idx++) {
			if(idx==0)	str+="(";
			else		str+=",";
			str+=String(Math.round(this_[idx]*1000)/1000);
		}
		if(this_.length>0) str+=")";
		return str;
	};
	var	Array_prototype_toColorString = function(this_) {
		var	str="";
		for(var	idx=0;idx<this_.length;idx++) {
			if(idx==0)	str+="(";
			else		str+=",";
			if(idx==3)	str+=Math.round(this_[idx]*100)/100;
			else		str+=Math.round(this_[idx]);
		}
		if(this_.length>0) str+=")";
		return str;
	};

/* ======================================================================
	CanvasObject/SingleFile.js
   ====================================================================== */
var	CanvasObject = {
	VERSION_NUMBER: "Release 1.0.0",
	singleFile: true,
	_getScriptLocation: (function() {
		var	r = new RegExp("(^|(.*?\\/))(CanvasObject[^\\/]*?\\.js)(\\?|$)"),
			s = document.getElementsByTagName('script'),
			src, m, l = "";
		for(var	i=0, len=s.length; i<len; i++) {
			src = s[i].getAttribute('src');
			if(src) {
				m = src.match(r);
				if(m) {
					l = m[1];
					break;
				}
			}
		}
		return (function() { return l; });
	})(),
	ImgPath : ''
};
/* ======================================================================
	CanvasObject/BaseTypes/Class.js
   ====================================================================== */
CanvasObject.Class = function() {
	var	len = arguments.length;
	var	P = arguments[0];
	var	F = arguments[len-1];
	var	C = typeof F.initialize == "function" ?
		F.initialize :
		function(){ P.prototype.initialize.apply(this, arguments); };
	if (len > 1) {
		var	newArgs = [C, P].concat(
				Array.prototype.slice.call(arguments).slice(1, len-1), F);
		CanvasObject.inherit.apply(null, newArgs);
	} else {
		C.prototype = F;
	}
	return C;
};
CanvasObject.inherit = function(C, P) {
	var	F = function() {};
	F.prototype = P.prototype;
	C.prototype = new F;
	var	i, l, o;
	for(i=2, l=arguments.length; i<l; i++) {
		o = arguments[i];
		if(typeof o === "function") {
			o = o.prototype;
		}
		CanvasObject.Util.extend(C.prototype, o);
	}
};
CanvasObject.Util = CanvasObject.Util || {};
CanvasObject.Util.extend = function(destination, source) {
	destination = destination || {};
	if (source) {
		for (var	property in source) {
			var	value = source[property];
			if (value !== undefined) {
				destination[property] = value;
			}
		}
		var	sourceIsEvt = typeof window.Event == "function"
						  && source instanceof window.Event;
		if (!sourceIsEvt
		   && source.hasOwnProperty && source.hasOwnProperty("toString")) {
			destination.toString = source.toString;
		}
	}
	return destination;
};

/* ======================================================================
	CanvasObject/vector.js
   ====================================================================== */
CanvasObject.vector = {
	  set : function(a,b) {return [        a,b        ];},
	  add : function(A,B) {return [A[0]+B[0],A[1]+B[1]];},
	  sub : function(A,B) {return [A[0]-B[0],A[1]-B[1]];},
	scale : function(a,A) {return [   a*A[0],a*A[1]   ];},
	inner : function(A,B) {return (A[0]*B[0]+A[1]*B[1]);},
	  dot : function(A,B) {return (A[0]*B[0]+A[1]*B[1]);},
	outer : function(A,B) {return (A[0]*B[1]-A[1]*B[0]);},
	cross : function(A,B) {return (A[0]*B[1]-A[1]*B[0]);},
	inverse : function(A) {return [    -A[0],-A[1]    ];},
	perpendicular : function(A){return [A[1],A[0]];},
	distanceSqr : function(A,B) {if(!B){B=A;A=[0,0];}
		return (Math.pow(B[0]-A[0],2) + Math.pow(B[1]-A[1],2));},
	distance : function(A,B) {return Math.sqrt(this.distanceSqr(A,B));},
	normalization : function(A) {
		var	d = this.distance(A);
		if(d==0)return [0,0];
		else	return [A[0]/d, A[1]/d];
	},
	angle : function(A,B) {				//ベクトルの角度
		if(!B){B=A;A=[0,0];}
		var	ang = function(A) {				//ベクトルの角度
			var	d = CanvasObject.vector.distance(A);
			if(d==0) return 0;
			var	s=Math.acos(A[0]/d);		//角度θを求める
			if( A[1] < 0 )	s=2*Math.PI-s;	//θ＞πの時
			return (s/Math.PI)*180.0;		//ラジアンを度に変換
		};
		return ang(CanvasObject.vector.sub(B,A));
	},
	rotate : function(A,ang) {
		return [Math.cos(ang*Math.PI/180) * A[0] - Math.sin(ang*Math.PI/180) * A[1]
			  , Math.sin(ang*Math.PI/180) * A[0] + Math.cos(ang*Math.PI/180) * A[1]];
	},
	rotateIntoSpaceOf : function(A,ang) {
		return this.rotate([-A[0],-A[1]], ang);
	},
	transform : function(A,ang,B) {
		return (this.add(this.rotate(A, ang), B));
	},
	clamp : function(a, nim, max) {
		if( nim <= max ) {
			if (a >= max) a = max;
			else if (a < min) a = min;
		}
		return a;
	},
}
CanvasObject.math = {
	//直線A,B
	linear : function(A,B) {
		var	a;
		if( B[0]-A[0] != 0 )	a = (B[1]-A[1])/(B[0]-A[0]);
		else					a = 0;
		var	b = A[1]-a*A[0];
		return function(x) { return (a*x+b);};
	},
	//線分A,Bの中点M
	middlePoint : function(A,B) {
		var	mx = (B[0]+A[0])/2;
		if( B[0] != A[0] )	var	my = (CanvasObject.math.linear(A,B))(mx);
		else				var	my = (B[1]+A[1])/2;
		return [mx,my];
	}
};
CanvasObject.code = {
	isKanji : function (c){ // c:判別したい文字
		var	unicode = c.charCodeAt(0);
		if ( (unicode>=0x4e00  && unicode<=0x9fcf)	|| // CJK統合漢字
			 (unicode>=0x3400  && unicode<=0x4dbf)	|| // CJK統合漢字拡張A
			 (unicode>=0x20000 && unicode<=0x2a6df) || // CJK統合漢字拡張B
			 (unicode>=0xf900  && unicode<=0xfadf)	|| // CJK互換漢字
			 (unicode>=0x2f800 && unicode<=0x2fa1f) )  // CJK互換漢字補助
			return true;
		return false;
	},
	isHiragana : function (c){
		var	unicode = c.charCodeAt(0);
		if ( unicode>=0x3040 && unicode<=0x309f )
			return true;
		return false;
	},
	isKatakana : function (c){
		var	unicode = c.charCodeAt(0);
		if ( unicode>=0x30a0 && unicode<=0x30ff )
			return true;
		return false;
	},
	isHankakuKana : function (c){
		var	unicode = c.charCodeAt(0);
		if ( unicode>=0xff61 && unicode<=0xff9f )
			return true;
		return false;
	}
};

/* ======================================================================
	CanvasObject/canvas.js
   ====================================================================== */
CanvasObject.rgba_style = function(c) {
	if( Array.isArray(c) ){
		return "rgba("+c[0]+","+c[1]+","+c[2]+","+((c.length>=4) ? c[3] : 1.0)+")";
	}else{
		return c;
	}
};
CanvasObject.rgba_c = function(c) {
	if( Array.isArray(c) ){
		return [255-c[0],255-c[1],255-c[2],((c.length>=4) ? c[3] : 1.0)];
//		return [286-c[0],286-c[1],286-c[2],((c.length>=4) ? c[3] : 1.0)];
	}else{
		return c;
	}
};
CanvasObject.to_rgb_arr = function(rgb) {
	var	r,g,b;
	if( Array.isArray(rgb) ){
		r = parseInt(rgb[0]);
		g = parseInt(rgb[1]);
		b = parseInt(rgb[2]);
	}else if( rgb.slice(0,3) == "rgb") {
	// "rgb(999,999,999)" の場合
		rgb = rgb.slice(3).rgb.replace("(","").replace(")","").rgb.split(",");
		r = parseInt(rgb[0]);
		g = parseInt(rgb[1]);
		b = parseInt(rgb[2]);
	}else if( rgb.slice(0,1) == "#" && rgb.length >= 7 ) {
	// "#ffffff" の場合
		r = parseInt(rgb.slice(1,3),16);
		g = parseInt(rgb.slice(3,5),16);
		b = parseInt(rgb.slice(5)  ,16);
	}else if( rgb.slice(0,1) == "#" && rgb.length >= 4 ) {
	// "#fff" の場合
		r = parseInt(rgb.slice(1,2)+"0",16);
		g = parseInt(rgb.slice(2,3)+"0",16);
		b = parseInt(rgb.slice(3)  +"0",16);
	}else{
		var	colorName =
			[ ["red"					,"#FF0000",[255,  0,  0]
			],["darkred"				,"#8B0000",[139,  0,  0]
			],["maroon"					,"#800000",[128,  0,  0]
			],["lightcoral"				,"#F08080",[240,128,128]
			],["rosybrown"				,"#BC8F8F",[188,143,143]
			],["indianred"				,"#CD5C5C",[205, 92, 92]
			],["firebrick"				,"#B22222",[178, 34, 34]
			],["brown"					,"#A52A2A",[165, 42, 42]
			],["mistyrose"				,"#FFE4E1",[225,228,225]
			],["salmon"					,"#FA8072",[250,128,114]
			],["tomato"					,"#FF6347",[255, 99, 71]
			],["darksalmon"				,"#E9967A",[233,150,122]
			],["coral"					,"#FF7F50",[255,127, 80]
			],["orangered"				,"#FF4500",[255, 69,  0]
			],["lightsalmon"			,"#FFA07A",[255,160,122]
			],["sienna"					,"#A0522D",[160, 82, 45]
			],["seashell"				,"#FFF5EE",[255,245,238]
			],["saddlebrown"			,"#8B4513",[139, 69, 19]
			],["sandybrown"				,"#F4A460",[244,164, 96]
			],["peachpuff"				,"#FFDAB9",[255,218,185]
			],["peru"					,"#CD853F",[205,133, 65]
			],["linen"					,"#FAF0E6",[250,240,230]
			],["chocolate"				,"#D2691E",[210,105, 30]
			],["bisque"					,"#FFE4C4",[255,228,196]
			],["darkorange"				,"#FF8C00",[255,140,  0]
			],["burlywood"				,"#DEB887",[222,184,135]
			],["tan"					,"#D2B48C",[210,180,140]
			],["antiquewhite"			,"#FAEBD7",[250,235,215]
			],["navajowhite"			,"#FFDEAD",[255,222,173]
			],["blanchedalmond"			,"#FFEBCD",[255,235,205]
			],["papayawhip"				,"#FFEFD5",[255,239,213]
			],["moccasin"				,"#FFE4B5",[255,228,181]
			],["orange"					,"#FFA500",[255,165,  0]
			],["oldlace"				,"#FDF5E6",[253,245,230]
			],["wheat"					,"#F5DEB3",[245,222,179]
			],["floralwhite"			,"#FFFAF0",[255,250,240]
			],["darkgoldenrod"			,"#B8860B",[184,134, 11]
			],["goldenrod"				,"#DAA520",[218,165, 32]
			],["cornsilk"				,"#FFF8DC",[255,248,220]
			],["gold"					,"#FFD700",[255,215,  0]
			],["lemonchiffon"			,"#FFFACD",[255,250,205]
			],["palegoldenrod"			,"#EEE8AA",[238,232,170]
			],["khaki"					,"#F0E68C",[240,230,140]
			],["darkkhaki"				,"#BDB76B",[189,183,107]
			],["ivory"					,"#FFFFF0",[255,255,240]
			],["lightyellow"			,"#FFFFE0",[255,255,224]
			],["beige"					,"#F5F5DC",[245,245,220]
			],["lightgoldenrodyellow"	,"#FAFAD2",[250,250,210]
			],["yellow"					,"#FFFF00",[255,255,  0]
			],["olive"					,"#808000",[128,128,  0]
			],["yellowgreen"			,"#9ACD32",[154,205, 50]
			],["olivedrab"				,"#6B8E23",[107,142, 35]
			],["darkolivegreen"			,"#556B2F",[ 85,107, 47]
			],["greenyellow"			,"#ADFF2F",[173,255, 47]
			],["chartreuse"				,"#7FFF00",[127,255,  0]
			],["lawngreen"				,"#7CFC00",[124,252,  0]
			],["lime"					,"#00FF00",[  0,255,  0]
			],["green"					,"#008000",[  0,128,  0]
			],["darkgreen"				,"#006400",[  0,100,  0]
			],["honeydew"				,"#F0FFF0",[240,255,240]
			],["palegreen"				,"#98FB98",[152,251,152]
			],["lightgreen"				,"#90EE90",[144,238,144]
			],["limegreen"				,"#32CD32",[ 50,205, 50]
			],["darkseagreen"			,"#8FBC8F",[143,188,143]
			],["forestgreen"			,"#228B22",[ 34,139, 34]
			],["mediumseagreen"			,"#3CB371",[ 60,179,113]
			],["seagreen"				,"#2E8B57",[ 46,139, 87]
			],["springgreen"			,"#00FF7F",[  0,255,127]
			],["mintcream"				,"#F5FFFA",[245,255,250]
			],["mediumspringgreen"		,"#00FA9A",[  0,250,154]
			],["mediumaquamarine"		,"#66CDAA",[102,205,170]
			],["aquamarine"				,"#7FFFD4",[127,255,212]
			],["turquoise"				,"#40E0D0",[ 64,224,208]
			],["lightseagreen"			,"#20B2AA",[ 32,178,170]
			],["mediumturquoise"		,"#48D1CC",[ 72,209,204]
			],["azure"					,"#F0FFFF",[250,255,255]
			],["lightcyan"				,"#E0FFFF",[224,255,255]
			],["aqua"					,"#00FFFF",[  0,255,255]
			],["cyan"					,"#00FFFF",[  0,255,255]
			],["darkcyan"				,"#008B8B",[  0,139,139]
			],["teal"					,"#008080",[  0,128,128]
			],["darkslategray"			,"#2F4F4F",[ 47, 79, 79]
			],["paleturquoise"			,"#AFEEEE",[175,238,238]
			],["darkturquoise"			,"#00CED1",[  0,206,209]
			],["cadetblue"				,"#5F9EA0",[ 95,158,160]
			],["powderblue"				,"#B0E0E6",[176,224,230]
			],["lightblue"				,"#ADD8E6",[173,216,230]
			],["deepskyblue"			,"#00BFFF",[  0,191,255]
			],["skyblue"				,"#87CEEB",[135,206,235]
			],["lightskyblue"			,"#87CEFA",[135,206,250]
			],["aliceblue"				,"#F0F8FF",[240,248,255]
			],["steelblue"				,"#4682B4",[ 70,130,180]
			],["dodgerblue"				,"#1E90FF",[ 30,144,255]
			],["lightslategray"			,"#778899",[119,136,153]
			],["slategray"				,"#708090",[112,128,144]
			],["lightsteelblue"			,"#B0C4DE",[176,196,222]
			],["cornflowerblue"			,"#6495ED",[100,149,237]
			],["royalblue"				,"#4169E1",[ 65,105,225]
			],["blue"					,"#0000FF",[  0,  0,255]
			],["mediumblue"				,"#0000CD",[  0,  0,205]
			],["darkblue"				,"#00008B",[  0,  0,139]
			],["navy"					,"#000080",[  0,  0,128]
			],["ghostwhite"				,"#F8F8FF",[248,248,255]
			],["lavender"				,"#E6E6FA",[230,230,250]
			],["midnightblue"			,"#191970",[ 25, 25,112]
			],["mediumslateblue"		,"#7B68EE",[123,104,238]
			],["slateblue"				,"#6A5ACD",[106, 90,205]
			],["darkslateblue"			,"#483D8B",[ 72, 61,139]
			],["mediumpurple"			,"#9370DB",[147,112,219]
			],["blueviolet"				,"#8A2BE2",[138, 43,226]
			],["indigo"					,"#4B0082",[ 75,  0,130]
			],["darkorchid"				,"#9932CC",[153, 50,204]
			],["darkviolet"				,"#9400D3",[148,  0,211]
			],["mediumorchid"			,"#BA55D3",[186, 85,211]
			],["magenta"				,"#FF00FF",[255,  0,255]
			],["fuchsia"				,"#FF00FF",[255,  0,255]
			],["darkmagenta"			,"#8B008B",[139,  0,139]
			],["purple"					,"#800080",[128,  0,128]
			],["violet"					,"#EE82EE",[238,130,238]
			],["thistle"				,"#D8BFD8",[216,191,216]
			],["plum"					,"#DDA0DD",[221,160,221]
			],["orchid"					,"#DA70D6",[218,112,214]
			],["mediumvioletred"		,"#C71585",[199, 21,133]
			],["deeppink"				,"#FF1493",[255, 20,147]
			],["hotpink"				,"#FF69B4",[255,105,180]
			],["lavenderblush"			,"#FFF0F5",[255,240,245]
			],["palevioletred"			,"#DB7093",[219,112,147]
			],["crimson"				,"#DC143C",[220, 20, 60]
			],["pink"					,"#FFC0CB",[255,192,203]
			],["lightpink"				,"#FFB6C1",[255,182,193]
			],["snow"					,"#FFFAFA",[255,250,250]
			],["white"					,"#FFFFFF",[255,255,255]
			],["whitesmoke"				,"#F5F5F5",[245,245,245]
			],["gainsboro"				,"#DCDCDC",[220,220,220]
			],["lightgrey"				,"#D3D3D3",[211,211,211]
			],["silver"					,"#C0C0C0",[192,192,192]
			],["darkgray"				,"#A9A9A9",[169,169,169]
			],["gray"					,"#808080",[128,128,128]
			],["dimgray"				,"#696969",[105,105,105]
			],["black"					,"#000000",[  0,  0,  0]
			]];
		var	rgb_u = rgb.toUpperCase();
		var	rgb_l = rgb.toLowerCase();
		var	len = colorName.length;
		var	col;
		for(col=0;col<len;col++) {
			if( rgb_l == colorName[col][0] ) break;
			if( rgb_u == colorName[col][1] ) break;
		}
		if(col<len) {
			r = colorName[col][2][0];
			g = colorName[col][2][1];
			b = colorName[col][2][2];
		}
	}
	return [r,g,b,1];
};
//-- input check of the user data[r,g,b,a]
//	(ex:  input_rgba = [255,255,255,1]  or "#99999" or "blue")
CanvasObject.supplement_input_rgba_data = function(accept_rgba, input_rgba) {
	if ( ! input_rgba )	return null;
	if( Array.isArray(input_rgba) ){
		if( !Array.isArray(accept_rgba) ) accept_rgba = [0,0,0,1];
		if ( input_rgba.length != 3 && input_rgba.length != 4 )	return null;
		var	col;
		for(col=0;col<3;col++) {	//[r,g,b,-]
			if(   isFloat(input_rgba[col]) ) {
				accept_rgba[col]=parseInt(input_rgba[col]);
					 if(accept_rgba[col]<0  ){accept_rgba[col]=0;}
				else if(accept_rgba[col]>255){accept_rgba[col]=255;}
			}
		}
		if ( input_rgba.length == 4 ) {	//[-,-,-,a]
			if( isFloat(input_rgba[col]) ) {
				accept_rgba[col]=parseFloat(input_rgba[col]);
					 if(accept_rgba[col]<0.0){accept_rgba[col]=0.0;}
				else if(accept_rgba[col]>1.0){accept_rgba[col]=1.0;}
			}
		}else	accept_rgba.push(1.0);
	}else{	// just accept a "#99999" or "blue"
		accept_rgba = CanvasObject.to_rgb_arr(input_rgba);
		if( isInt(accept_rgba[0]) ) {
			if( accept_rgba.length == 3 ) accept_rgba.push(1);
		}else{
			accept_rgba = new String(input_rgba);
		}
	}
	return accept_rgba;
};
//-- input check of the user data[x,y [,r]] r:radius of curvature
CanvasObject.supplement_input_xy_data = function(accept_xy, input_xy) {
	if ( ! input_xy )	return null;
	if ( input_xy.length < 2 )	return null;
	for(var	idx=0;idx<input_xy.length && idx<accept_xy.length;idx++) {
		if( isFloat(input_xy[idx]) ) {
			accept_xy[idx] = parseFloat(input_xy[idx]);
		}
	}
	return accept_xy;
};
//--customize the size of the array
//	customize_array の配列を base_array の大きさに合わせる。
//	customize_array のデータは、配列の大きさが base_array より
//	大きい場合は大きい分を削除するが、もともと customize_array に
//	格納されているデータは変更しない。
//		・同じ大きさは場合は何もしない。
//		・不足の場合は push() で空配列を追加する。
//		・多い場合は、slice() で取り除く。
//		・customize_array が null の場合は、新たに配列を生成する。
CanvasObject.customize_array_size = function(base_array, customize_array) {
	if( base_array.length == 0 )	return [];
	if ( ! customize_array ) customize_array = new Array(base_array.length);
	else {
		var	dev = base_array.length - customize_array.length;
		if( dev < 0 ) {
			customize_array =
					customize_array.slice(-customize_array.length, dev);
		}else if( dev > 0 ) {
			for (var	idx=0;idx<dev;idx++) {
				customize_array.push([]);
			}
		}
	}
	return customize_array;
};
//-- input check of the user datas(x,y)
//座標データ集合 points_from から points_to へコピーし、
//points_toの参照を返却する。
//座標データは [x,y[,r]]の配列であり、座標データの集合は
//	[ [x1,y1[,r1]], [x2,y2[,r2]], ... ] となる。(x,y,rは実数)
//	・points_to が nullの場合は配列を new して格納し、その参照を返却する
//	・points_to の配列サイズが points_from より小さい場合は、
//	  不足領域を CanvasObject.customize_array_size により取得する。
//	・points_to の配列サイズが points_from より大きい場合は、
//	  超過領域を CanvasObject.customize_array_size により削除する。
CanvasObject.points_copy = function(points_from, points_to) {
	//customize points array size
	points_to = CanvasObject.customize_array_size(points_from, points_to);
	//data copy
	for(var	idx=0;idx<points_from.length;idx++) {
		//customize coordinate element array size
		points_to[idx] =
		CanvasObject.customize_array_size(points_from[idx], points_to[idx]);
		for(var	pos=0;pos<points_from[idx].length;pos++) {
			if( isFloat(points_from[idx][pos]) ) {
				points_to[idx][pos] = parseFloat(points_from[idx][pos]);
			}else{
				points_to[idx][pos] = 0;
			}
		}
	}
	return points_to;
};

CanvasObject.canvas = CanvasObject.Class({
	canvas_element:null,
	ctx:null,
	div_element:null,
	initialize: function(canvas_element) {
		this.canvas_element = canvas_element;
		if (!this.canvas_element.getContext)	return false;
		this.ctx = this.canvas_element.getContext('2d');
		this.clear_color = [255,255,255,0.0];
		this.object_arr = [];
		// ------ debug -----
		this.div_element = document.createElement('div');
		if( this.hasOwnProperty('parentNode') &&
			this.canvas_element.parentNode ) {
			this.canvas_element.parentNode.appendChild(this.div_element);
		}else{
			document.body.appendChild(this.div_element);
		}
	},
	getCanvasElement: function() {return this.canvas_element;},
	getContext: function() {return this.ctx;},
	clear_color:null,
	clearColor: function(rgba) {
		this.clear_color = CanvasObject.supplement_input_rgba_data(this.clear_color, rgba);
		return this;
	},
	globalCompositeOperation:null,
	setCompositeOperation	: function(co)		{
		if( co &&
		   (
			co == "source-atop"			||
			co == "source-in"			||
			co == "source-out"			||
			co == "source-over"			||
			co == "destination-atop"	||
			co == "destination-in"		||
			co == "destination-out"		||
			co == "destination-over"	||
			co == "lighter"				||
			co == "copy"				||
			co == "xor"					 )
		) {this.globalCompositeOperation = co;}
		return this;
	},
	object_arr:null,
	push: function(obj) {return this.object_arr.push(obj);},
	pop: function(obj) {
		if( !obj )	return this.object_arr.pop();
		else{
			for(var	idx=0;idx<this.object_arr.length;idx++) {
				if( this.object_arr[idx] === obj ) {
					this.object_arr = this.object_arr.slice(0, idx);
					if( idx < this.object_arr.length - 1) {
						this.object_arr = this.object_arr.concat(
							this.object_arr.slice(
								idx+1, this.object_arr.length-idx));
					}
				}
			}
			return obj;
		}
	},
	refresh: function() {
				if( Array.isArray(this.clear_color) &&
					this.clear_color[0] == 255 &&
					this.clear_color[1] == 255 &&
					this.clear_color[2] == 255 &&
					this.clear_color[3] == 0.0	) {		//canvas clear
			//defaultの白透明の場合は clearRect() を行う
			this.ctx.clearRect(
				0,0,this.canvas_element.width,this.canvas_element.height);
		}else if(	Array.isArray(this.clear_color) &&
					this.clear_color[3] == 0.0	) {		//nothing
			//default以外の透明の場合は 何もしない
		}else{											//canvas paintting
			//それ以外は、指定のクリアカラーで クリアする。
			if( this.globalCompositeOperation ) {
				this.ctx.globalCompositeOperation = this.globalCompositeOperation;
			}
			this.ctx.fillStyle = CanvasObject.rgba_style(this.clear_color);
			this.ctx.fillRect(
				0,0,this.canvas_element.width,this.canvas_element.height);
		}
			//layer_z の大きさでソート
			//基本的にはオブジェクトは最初に作成したものはlayer_zは小さいので、
			//最初に描画処理が行われる。つまり、下の方に描かれる。
		this.object_arr.sort(
			function(a,b){
				if( a.getLayer() > b.getLayer() )	return  1;
				else 								return -1;
			}
		);
		//canvas に登録された object を全て描画する
		for( var	idx=0;idx<this.object_arr.length;idx++ ) {
			if( typeof this.object_arr[idx].draw == "function" ) {
				this.ctx.save();
				this.object_arr[idx].draw();
				this.ctx.restore();
			}
		}
		// ------ debug -----
		this.ctx.save();
		this.grid();		// grid line 描画
		this.ctx.restore();
		this.object_info(this.div_element);
	},
	SEQUENCE: {
		 CanvasObject_shape_layer			:0	// layer管理
	},
	sequenceNextval: function( className ) {
		return ++this.SEQUENCE[className.replaceAll(".","_")];
	},
	sequenceCurrval: function( className ) {
		return this.SEQUENCE[className.replaceAll(".","_")];
	},
	sequenceUpdateval: function( className, val ) {
		if( this.SEQUENCE[className.replaceAll(".","_")] < val ) {
			this.SEQUENCE[className.replaceAll(".","_")] = val;
		}
		return this.SEQUENCE[className.replaceAll(".","_")];
	},
	getCount: function( className ) {
		if( !className ) return this.object_arr.length;
		var	cnt;
		for( var	idx=0;idx<this.object_arr.length;idx++ ) {
			if( className == this.object_arr[idx].CLASS_NAME ) cnt++;
		}
		return cnt;
	},
	// ------ debug -----------------------------------------------------------
	debug_grid_flg: false,		//debug用にオブジェクトの座標を表示するフラグ
	grid_disp: function(f)	{
		if ( f == true || f == false )	this.debug_grid_flg = f;
		return this.debug_grid_flg;
	},
	grid	: function()	{
	//□debug_flg=trueの場合に実行される
		if ( this.debug_grid_flg ) {
			//破線
//			var	dashList = [12, 3, 3, 3];
			var	dashList = [7, 3];
			this.ctx.setLineDash(dashList);
			var	gridColor = CanvasObject.rgba_c(this.clear_color);
			if( Array.isArray(gridColor) )	gridColor[3]=1.0;
			this.ctx.strokeStyle = CanvasObject.rgba_style(gridColor);
			//線の値
			this.ctx.font = "14px 'ＭＳ 明朝'";
			this.ctx.fillStyle = CanvasObject.rgba_style(gridColor);

			//線の描画
			var	del = 100;
			for(var	x=0;x<this.canvas_element.width;x+=del) {
				this.ctx.moveTo(x,0);
				this.ctx.lineTo(x,this.canvas_element.height);
				var	str = "("+x+",0)";
				this.ctx.fillText(str,x,20);
			}
			for(var	y=0;y<this.canvas_element.height;y+=del) {
				this.ctx.moveTo(0                        ,y);
				this.ctx.lineTo(this.canvas_element.width,y);
				var	str = "(0,"+y+")";
				this.ctx.fillText(str,0,y+20);
			}
			this.ctx.stroke();
		}
	},
	debug_coordinate_flg: false,//debug用にオブジェクトの座標を表示するフラグ
	coordinate_disp: function(f)	{
		if ( f == true || f == false )	this.debug_coordinate_flg = f;
		return this.debug_coordinate_flg;
	},
	x_mark	: function(xy)	{
	//□debug_flg=trueの場合に実行される
		if ( this.debug_coordinate_flg  ) {
			var	len=4;
			var	lineWidth = this.ctx.lineWidth;
			this.ctx.lineWidth = 1;
			this.ctx.moveTo(xy[0]-len,xy[1]-len);
			this.ctx.lineTo(xy[0]+len,xy[1]+len);
			this.ctx.moveTo(xy[0]-len,xy[1]+len);
			this.ctx.lineTo(xy[0]+len,xy[1]-len);
			this.ctx.closePath();
			this.ctx.stroke();
			this.ctx.lineWidth = lineWidth;
		}
	},
	o_mark	: function(xy)	{
	//□debug_flg=trueの場合に実行される
		if ( this.debug_coordinate_flg  ) {
			var	len=2;
			var	lineWidth = this.ctx.lineWidth;
			this.ctx.lineWidth = 1;
			this.ctx.moveTo(xy[0]-len,xy[1]-len);
			this.ctx.arc(xy[0],xy[1],len,0,2*Math.PI);
			this.ctx.closePath();
			this.ctx.lineWidth = lineWidth;
		}
	},
	coordinate	: function(xy, t_xy)	{
	//□debug_flg=trueの場合に実行される
		if ( this.debug_coordinate_flg ) {
			var	str = "("+Math.floor(xy[0]+t_xy[0])
					 +","+Math.floor(xy[1]+t_xy[1])+")";
			var	dx = (xy[0]>this.canvas_element.width -20)
						  ? this.canvas_element.width -20 : xy[0];
			var	dy = (xy[1]>this.canvas_element.height-20)
						  ? this.canvas_element.height-20 : xy[1];

//			this.ctx.save();
			this.ctx.fillText(str,dx,dy);
//			this.ctx.restore();
		}
	},
	debug_object_info_flg: false,//debug用にオブジェクトの座標を表示するフラグ
	object_info_disp: function(f)	{
		if ( f == true || f == false )	this.debug_object_info_flg = f;
		return this.debug_object_info_flg;
	},
	traceArea : null,
	trace : function ( str ){
		if( !this.traceArea ) {
			this.traceArea = document.createElement('div');
			document.body.appendChild(this.traceArea);
		}
		this.traceArea.innerHTML = str;
	},
	offsetSize : function (element) {
		//offsetWidthとoffsetHeight
		var	offsetLeft = 0, offsetTop = 0;
		var	elm_top = element;
		while(elm_top) {
			offsetLeft += elm_top.offsetLeft >> 0;
			offsetTop += elm_top.offsetTop >> 0;
			elm_top = elm_top.parentNode;
		}
		offsetLeft -= document.documentElement.scrollLeft;
		offsetTop -= document.documentElement.scrollTop;
		return { x1:offsetLeft
				,y1:offsetTop
				,x2:offsetLeft+element.offsetWidth
				,y2:offsetTop +element.offsetHeight
				,width:element.offsetWidth
				,height:element.offsetHeight};
	},
	creatTable : function(element, RR,CC,SZw,SZh) {
		var	table = document.createElement('table');
//		table.setAttribute("style", "border-collapse:collapse; border:1px");
		table.setAttribute("border", "1");
		table.setAttribute("cellspacing", "0");
		table.setAttribute("cellpadding", "0");
		if( element )	element.appendChild(table);
		var	cell = new Array(RR);
		for(var	row=0;row<RR;row++) {
			var	tr = document.createElement('tr');
			tr.setAttribute("style", "text-align:left;vertical-align:top;");
			table.appendChild(tr);
			cell[row] = new Array(CC);
			for(var	col=0;col<CC;col++) {
				var	td = document.createElement('td');
				td.setAttribute("style", "margin:5px;padding:5px;"
					+ ( (SZw) ? "width:"+SZw+"px;" : "" )
					+ ( (SZh) ? "height:"+SZh+"px;" : "" )
				);
				tr.appendChild(td);
//				var	pre = document.createElement('pre');
//				td.appendChild(pre);
				cell[row][col] = td;
			}
		}
		return cell;
	},
	cell:null,
	object_info	: function(elment)	{
		if( this.debug_object_info_flg && this.object_arr.length > 0 ) {
			var	RR,CC=4;
			if( this.object_arr.length < CC ) CC = this.object_arr.length;
			RR = parseInt(this.object_arr.length/CC)
				+((this.object_arr.length%CC) ? 1 : 0);
			if( !this.cell ) {
				this.cell = this.creatTable(document.body, RR, CC);
			}
			for(var	idx=0;idx<this.object_arr.length;idx++ ) {
				this.cell[parseInt(idx/CC)][idx%CC].innerHTML
				= this.object_arr[idx].toString().replace(/\r?\n/g, '<br/>');
			}
		}
	},
	CLASS_NAME: "CanvasObject.canvas"
});
CanvasObject.canvas.prototype.toString = function () {
	var	str;
		str  = "["+this.CLASS_NAME+"]"
		if( Array.isArray(this.clear_color) ){
			str += Array_prototype_toColorString(this.clear_color)
		}else{
			str += this.clear_color;
		}
	return str;
}
/* ======================================================================
	CanvasObject/shape.js
   ====================================================================== */
CanvasObject.shape = {
	//paths()で３点を線で結ぶときの中点に曲率半径を指定された場合、
	//半径の最小値
	PATHS_RADIUS_OF_CURVATURE_MIN:3,
	//	true:ctx.rotate()で回転
	//	false:rotation_matrix()で回転
	//		処理の重さは同じ程度
	//		ex8 はtrueならOK
	//		背景パターンの見え方
	//			true:一緒にパターン画像も動く
	//			false:一緒に動かない(窓枠からパターン画像を除く感じ)
	PATHS_ROTATION_MATRIX_USE:false,
	// polygonの重心を算出
	centroid : function(points) {
		var	centroid=[0,0];
		for(var	idx=0;idx<points.length;idx++) {
			centroid[0] += points[idx][0];
			centroid[1] += points[idx][1];
		}
		centroid[0] /= points.length;
		centroid[1] /= points.length;
		return centroid;
	},
	//-- calculate a coordinate in a different anchor point
	point_re_normalization : function(update_points
		, anchor_point_now, anchor_point_next) {
		var	difference_x = anchor_point_next[0] - anchor_point_now[0];
		var	difference_y = anchor_point_next[1] - anchor_point_now[1];
		for(var	idx=0;idx<update_points.length;idx++) {
			update_points[idx][0] -= difference_x;
			update_points[idx][1] -= difference_y;
		}
		return update_points;
	},
	rotation_points : function(point_set_nor, angle) {
		if( angle%360 != 0 ) {
			var	x,y;
			for(var	idx=0;idx<point_set_nor.length;idx++) {
				x=point_set_nor[idx][0],y=point_set_nor[idx][1];
				point_set_nor[idx][0] =
				x*Math.cos(angle/180*Math.PI) - y*Math.sin(angle/180*Math.PI);
				point_set_nor[idx][1] =
				x*Math.sin(angle/180*Math.PI) + y*Math.cos(angle/180*Math.PI);
			}
		}
		return point_set_nor;
	},
	scale_points : function(point_set_nor, scaleMagnification) {
		if(	scaleMagnification[0] != 1.0 ||
			scaleMagnification[1] != 1.0 ) {
			for(var	idx=0;idx<point_set_nor.length;idx++) {
				point_set_nor[idx][0] *= scaleMagnification[0];
				point_set_nor[idx][1] *= scaleMagnification[1];
			}
		}
		return point_set_nor;
	},
	text_size: function(ctx,text_string,font) {
	//文字サイズ算出
		if(font) {
			var	textFont = ctx.font;
			ctx.font = font;
		}
		var	ch_w = ctx.measureText(text_string).width;
		var	ch_h = parseInt(String(ctx.font.match(/[0-9]+px/))
			.replace("(","").replace(")","").replace("p","").replace("x",""));
		if(font) {
			ctx.font = textFont;
		}
		if( !ch_h )	ch_h=1;
		return {width:ch_w,height:ch_h};
	},
	message_size: function(ctx,text_string,font,width_fix) {
		//1文字の文字幅を取得 ※半角アルファベットの"A"を代表で利用
		var	text_sz = CanvasObject.shape.text_size(ctx, "A", font);
		var	ch_num_per_line = 0;
		if( width_fix ) {
			//1行に描画できる半角文字数を算出
			ch_num_per_line = parseInt(width_fix/text_sz.width);
			if( ch_num_per_line < 1 )	ch_num_per_line = 1;
		}
		//1行に描画できる文字数を超える場合、行の分割
		var	text_init_arr = text_string.split("\n");
		var	text_str_line = [];
		var	text_cnt_line = [];
		for(var	ln=0;ln<text_init_arr.length;ln++) {
			var	ch;
			var	loop_num = text_init_arr[ln].length;
			var	text_str = "";
			var	text_cnt = 0;
			for(var	idx=0;idx<loop_num;idx++) {
				ch = text_init_arr[ln].substring(idx,idx+1);	//1文字取得
				if( escape(ch).length >= 6 )	text_cnt+=2;
				else							text_cnt+=1;
				if(( 0 < ch_num_per_line && ch_num_per_line < text_cnt) &&
					text_str.length > 0 ) {
				//漢字の場合、ch_num_per_line=1でもtext_cnt=2なので、
				//text_strが空とならないように、text_str.length > 0 とする
					text_str_line.push(text_str);
					text_str="";
					text_cnt_line.push(
						text_cnt - ((escape(ch).length >= 6) ? 2 : 1));
					text_cnt = (escape(ch).length >= 6) ? 2 : 1;
				}
				text_str+=ch;
			}
			if(text_str.length > 0) {
				text_str_line.push(text_str);
				text_cnt_line.push(text_cnt);
			}
		}
		var	ch_w=0;
		for(var	ln=0;ln<text_cnt_line.length;ln++) {
			ch_w = Math.max(ch_w,text_cnt_line[ln]);
		}
		return	{width:ch_w*text_sz.width
				,height:text_str_line.length*text_sz.height};
	},
	image_size: function(image_file) {
	//画像サイズ算出
		var	img = new Image();
		img.src = image_file;
		for(var	idx=0;idx<100000;idx++) if(img.complete) break;	//load wait
		return {width:img.width,height:img.height};
	},
	error	: function(this_,msg)	{
		var	str;
		str += "["+this_.CLASS_NAME+"] ERROR : " + msg;
		alert(str);
	},
	end:0
};
/* ======================================================================

	(01)	getCanvas				(21)	setFont
	(02)	getCanvasElement		(22)	setTextAlign
	(03)	getContext				(23)	setTextBaseline
	(04)	push					(24)	setLayer
	(05)	pop						(25)	getLayer
	(06)	getName					(26)	setScale
	(07)	setStrokeColor			(27)	getScale
	(08)	getStrokeColor			(28)	setRotate
	(09)	setFillColor			(29)	getRotate
	(10)	getFillColor			(30)	setAnchorPoint
	(11)	setFillPattern			(31)	getAnchorPoint
	(12)	setShadowColor			(32)	setTranslate
	(13)	setShadowOffset			(33)	private_bind_link
	(14)	setShadowBlur			(34)	bind
	(15)	setCompositeOperation	(35)	getxywh
	(16)	setLineWidth			(36)	draw
	(17)	getLineWidth
	(18)	setLineCap
	(19)	setLineJoin
	(20)	setMiterLimit

   ====================================================================== */
CanvasObject.shape.private_base = CanvasObject.Class({
	canvas:null,
	initialize: function(canvas,xy,name) {
		this.canvas = canvas;
		// setAnchorPoint()の実行で anchorPoint をnextに変更
		this.anchor_point_next = [0,0];
		this.anchor_point = [0,0];			// anchorpoint local座標の原点
		this.fill_color = [0,0,0,1.0];		// objectの塗りつぶし色
		this.stroke_color = [0,0,0,1.0];	// objectの輪郭線の描画色
		this.shadow_color = [0,0,0,0.5];	// objectの影の色
		// anchorPoint を [0,0]から[xy[0],xy[1]]に移動する
		// これにより、polygonも移動する
		this.setTranslate(xy);
		this.layer_z = canvas.sequenceNextval("CanvasObject_shape_layer");
		if( !name )	{
			this.OBJECT_NAME = this.CLASS_NAME + "_" + ++this.SEQUENCE[0];
		}else		this.OBJECT_NAME = name;
		this.bind_points_set_link_global = [];
		this.bind_option = [];
	},
	//-------------------------------------------------------------------------

	/*(01)*/	getCanvas				: function()		{return this.canvas;},
	/*(02)*/	getCanvasElement		: function()		{return this.canvas.getCanvasElement();},
	/*(03)*/	getContext				: function()		{return this.canvas.getContext();},
	/*(04)*/	push					: function(o)		{return this.canvas.push(o);},
	/*(05)*/	pop						: function(o)		{return this.canvas.pop(o);},
	/*(06)*/	getName					: function()		{return this.OBJECT_NAME;},
	stroke_color:null,
	/*(07)*/	setStrokeColor			: function(rgba)	{
					this.stroke_color
					= CanvasObject.supplement_input_rgba_data(this.stroke_color, rgba);
					return this;
				},
	/*(08)*/	getStrokeColor			: function()		{return this.stroke_color;},
	fill_color:null,
	/*(09)*/	setFillColor			: function(rgba)	{
					this.fill_color
					= CanvasObject.supplement_input_rgba_data(this.fill_color, rgba);
					return this;
				},
	/*(10)*/	getFillColor			: function()		{return this.fill_color;},
	ptn_image:"",
	repetition:"repeat",
	/*(11)*/	setFillPattern			: function(image, repetition) {
					if( image ) {
						this.ptn_image = image;
						var	img = new Image();
						img.src = this.ptn_image;
					}
					if( repetition &&
					   (
						repetition == "repeat"   ||
						repetition == "repeat-x" ||
						repetition == "repeat-y" ||
						repetition == "no-repeat"
					   )
					) {
						this.repetition = repetition;
					}
					return this;
				},
	shadow_color:null,
	/*(12)*/	setShadowColor			: function(rgba)	{
					this.shadow_color
					= CanvasObject.supplement_input_rgba_data(this.shadow_color, rgba);
					return this;
				},
	/*(12)*/	getShadowColor			: function()		{return this.shadow_color;},
	shadow_offsetX:0.0,shadow_offsetY:0.0,
	/*(13)*/	setShadowOffset			: function(dx,dy)	{
					if( isFloat(dx) ) this.shadow_offsetX = parseFloat(dx);
					if( isFloat(dy) ) this.shadow_offsetY = parseFloat(dy);
					return this;
				},
	/*(13)*/	getShadowOffset			: function()		{return {x:this.shadow_offsetX,y:this.shadow_offsetY};},
	shadow_blur:0,
	/*(14)*/	setShadowBlur			: function(bl)		{
					if( isFloat(bl) ) {
						this.shadow_blur = parseFloat(bl);
						if( this.shadow_blur < 0 ) this.shadow_blur = 0;
					}
					return this;
				},
	/*(14)*/	getShadowBlur			: function()		{return this.shadow_blur;},
	globalCompositeOperation:null,
	/*(15)*/	setCompositeOperation	: function(co)		{
					//	図形やイメージの合成方法
					//	・source-atop
					//	    現在イメージの領域のみが描画される。
					//		重なった部分は新規イメージとなる。
					//	・source-in
					//	    重なった領域のみが描画される。
					//		重なった部分は新規イメージとなる。
					//	・source-out
					//	    新規イメージの領域のみが描画される。
					//		重なった部分は描画されない。
					//	・source-over
					//	    両方のイメージの領域が描画される。
					//		重なった部分は新規イメージとなる。（初期値）
					//	・destination-atop
					//	    新規イメージの領域のみが描画される。
					//		重なった部分は現在イメージとなる。
					//	・destination-in
					//	    重なった領域のみが描画される。
					//		重なった部分は現在イメージとなる。
					//	・destination-out
					//	    現在イメージの領域のみが描画される。
					//		重なった部分は描画されない。
					//	・destination-over
					//	    両方のイメージの領域が描画される。
					//		重なった部分は現在イメージとなる。
					//	・lighter
					//	    両方のイメージの領域が描画される。
					//		重なった部分は混色して描画される。
					//	・copy
					//	    新規イメージの領域のみが描画される。
					//		重なった部分は新規イメージとなる。
					//	・xor
					//	    両方のイメージの領域が描画される。
					//		重なった部分は描画されない。
					if( co &&
					   (
						co == ""					||
						co == "source-atop"			||
						co == "source-in"			||
						co == "source-out"			||
						co == "source-over"			||
						co == "destination-atop"	||
						co == "destination-in"		||
						co == "destination-out"		||
						co == "destination-over"	||
						co == "lighter"				||
						co == "copy"				||
						co == "xor"					 )
					) {this.globalCompositeOperation = co;}
					return this;
				},
	line_width:1.0,
	/*(16)*/	setLineWidth			: function(w)		{
					//線のスタイル  Line styles
					//線の幅
					//    線の幅を座標空間単位の距離で指定
					//    （0より大きい有限の数値のみ、初期値は1.0）
					if( isFloat(w) ) {
						this.line_width = parseFloat(w);
						if(this.line_width<0.0) this.line_width=0.0;
					}
					return this;
				},
	/*(17)*/	getLineWidth			: function()		{return this.line_width;},
	line_cap:"butt",
	/*(18)*/	setLineCap				: function(c)		{
					//	線端の形状
					//	・butt		ラインキャップ無し（初期値）
					//	・round		丸いラインキャップ
					//	・square	四角いラインキャップ
					if( c &&
					   (
						c == "butt"		||
						c == "round"	||
						c == "square"	)
					) {this.line_cap = c;}
					return this;
				},
	line_join:"miter",
	/*(19)*/	setLineJoin				: function(j)		{
					//	線接合の形状
					//	bevel	面取りする
					//	round	丸くする
					//	miter	面取りしないで、留め継ぎにする（初期値）
					if( j &&
					   (
						j == "bevel"	||
						j == "round"	||
						j == "miter"	)
					) {this.line_join = j;}
					return this;
				},
	miter_limit:10.0,
	/*(20)*/	setMiterLimit			: function(m)		{
					//	線の接合箇所をmiter表示にする限界
					//	比率
					//		線の接合箇所をmiter表示にする限界を比率で指定
					//		（0より大きい有限の数値のみ、初期値は10.0）
					if( isFloat(m) ) {
						this.miter_limit = parseFloat(m);
						if(this.miter_limit<0.0) this.miter_limit=0.0;
					}
					return this;
				},
	maxWidth:undefined,
	textFont:undefined,
	/*(21)*/	setFont					: function(f)		{
				//	フォントのスタイル・サイズ・種類
				//	font = "14px 'ＭＳ ゴシック'"
				//	font = "bold 14px 'ＭＳ 明朝'"
				//	font = "italic bold 20px sans-serif"
					this.textFont = f;
					return this;
				},
	text_align:"start",
	/*(22)*/	setTextAlign			: function(al)		{
				//	テキストの揃え位置
				//	・start       開始位置揃え（初期値）
				//	・end         終了位置揃え
				//	・lef         左揃え
				//	・right       右揃え
				//	・center      中央揃え
					if( al &&
					   (
						al == "start"	||
						al == "end"		||
						al == "lef"		||
						al == "right"	||
						al == "center"	)
					) {this.text_align = al;}
					return this;
				},
	text_baseline:"alphabetic",
	/*(23)*/	setTextBaseline			: function(bl)		{
				//	ベースラインの位置
				//	・top
				//	・hanging
				//	・middle
				//	・alphabetic		初期値
				//	・ideographic
				//	・bottom
					if( bl &&
					   (
						bl == "top"			||
						bl == "hanging"		||
						bl == "middle"		||
						bl == "alphabetic"	||
						bl == "ideographic"	||
						bl == "bottom"		)
					) {this.text_baseline = bl;}
					return this;
				},
	layer_z:0.0,
	/*(24)*/	setLayer				: function(z)		{
					if( isFloat(z) ) {
						this.layer_z = parseFloat(z);
						var	cur = canvas.sequenceCurrval(
									"CanvasObject_shape_layer");
						if( this.layer_z <= cur ) {
							this.layer_z = canvas.sequenceNextval(
									"CanvasObject_shape_layer");
						}else{
							canvas.sequenceUpdateval(
									"CanvasObject_shape_layer", this.layer_z);
						}
					}
					return this;
				},
	/*(25)*/	getLayer				: function()		{return this.layer_z;},
	//scale magnification
	scaleMagnification_x:1.0,scaleMagnification_y:1.0,
	/*(26)*/	setScale				: function(dx,dy)	{
					if( isFloat(dx) ) {
						this.scaleMagnification_x = parseFloat(dx);
					}
					if( isFloat(dy) ) {
						this.scaleMagnification_y = parseFloat(dy);
					}
					//bind option
					//bind モードが "mount"(貼り付け)の場合
					//自objectにbindしている相手objectも伸縮させる
					for(var	idx=0;idx<this.bind_option.length;idx++) {
						var	bind_obj = this.bind_option[idx][0];
						var	bind_opt = this.bind_option[idx][1];
						if( bind_opt ) {
							for(var	op=0;op<bind_opt.length-1;op++ ) {
								if( bind_opt[op] == "mount" ) {
									bind_obj.setScale(dx,dy);
								}
							}
						}
					}
					return this;
				},
	/*(27)*/	getScale				: function()		{
					return	{x:this.scaleMagnification_x
							,y:this.scaleMagnification_y};
				},
	rotationAngle:0.0,							//angle
	/*(28)*/	setRotate				: function(rotationAngle)	{
					if( isFloat(rotationAngle) ) {
						this.rotationAngle = parseFloat(rotationAngle);
					}
					//bind option
					//bind モードが "mount"(貼り付け)の場合
					//自objectにbindしている相手objectも回転させる
					for(var	idx=0;idx<this.bind_option.length;idx++) {
						var	bind_obj = this.bind_option[idx][0];
						var	bind_opt = this.bind_option[idx][1];
						if( bind_opt ) {
							for(var	op=0;op<bind_opt.length-1;op++ ) {
								if( bind_opt[op] == "mount" ) {
									bind_obj.setRotate(rotationAngle);
								}
							}
						}
					}
					return this;
				},
	/*(29)*/	getRotate				: function()		{return this.rotationAngle;},
	anchor_point_next:null,
	anchor_point:null,
	/*(30)*/	setAnchorPoint			: function(xy)		{
					CanvasObject.supplement_input_xy_data(
						this.anchor_point_next, xy);
					return this;
				},
	/*(31)*/	getAnchorPoint			: function()		{return this.anchor_point;},
	/*(32)*/	setTranslate		: function(xy)		{
					CanvasObject.supplement_input_xy_data(
						this.anchor_point, xy);
					return this;
				},
	bind_points_set_link_global:null,
	//自objectにbindした相手objectのgloval座標を格納する。
	//自objectでの変換結果はこの配列に格納し、相手objectに変換結果を与える。
	//座標変換を行うのは下位クラスであるため、上位クラスであるここでは領域を
	//保持するのみである。
	bind_option:null,
	//	bind_option =	{ object:bind_from_object	optionで影響を与える相手object
	//					, option:["mount"]			optionの値 現在は "mount"のみ
	//					}
	//自objectへのbind要求を複数受け付けられる
	//自objectへbindした座標は自objectの座標変換と同様の変換を与える
	/*(33)*/	private_bind_link		: function(bind_points_set_raw
									, bind_from_object, opposite_option)	{
					//raw data
					//save system reference
					//参照保持.計算結果の格納。これでbind元に座標を伝える
					this.bind_points_set_link_global.push(bind_points_set_raw);
					//option copy
					if(bind_from_object && Array.isArray(opposite_option)) {
						var	bind_option = new Array(opposite_option.length+1);
						for(var	pt=0;pt<opposite_option.length;pt++) {
							bind_option[pt] = [].concat(opposite_option[pt]);
						}
						this.bind_option.push([bind_from_object,bind_option]);
					}

					if( this.bind_to_object ) {
						//自分も誰かにbindしている身ならば、さらにbindする
						this.bind_to_object.private_bind_link(
							 bind_points_set_raw
							,bind_from_object, opposite_option);
					}
					return this;
				},
				//	bind は、自object(this)の持つ座標[x,y]の参照を
				//	他のobject(bind_to_object)に教えてあげて、
				//	自object(this)の座標(xy)も相手objectが移動・
				//	回転・伸縮などを行うとき、同じ変換をしてもらう
				//	行為。bindした座標[x,y]を通して、変換結果の恩恵
				//	を受ける。
				//	条件として、bindする座標は自objectのanchorPoint
				//	となる。このとき、option として、回転もしても
				//	らうことができる。
				//	これは、bind先(bind_to_object)が回転するとき、
				//	自object(this)も回転をしてもらう行為。
	bind_to_object:null,//bind先のobject bindは1つのobjectにしかできない
	bind_point_link_gloval:null,//child : bind [x,y] , null: non-bind
	/*(34)*/	bind					: function(bind_to_object, xy, bind_from_object, option)	{
					if( bind_to_object && isFloat(xy[0]) && isFloat(xy[1]) ) {
						//system reference data
						this.bind_point_link_gloval
						= [parseFloat(xy[0]),parseFloat(xy[1])];
						this.bind_to_object = bind_to_object;
						this.bind_to_object.private_bind_link(
							 this.bind_point_link_gloval
							,bind_from_object, option);
					}
					return this;
				},
	/*(35)*/	getxywh					: function()		{return	this;},	//non-use
	/*(36)*/	draw					: function()		{return	this;},	//non-use
	//-------------------------------------------------------------------------
	effectOriginal_getFlg : true,
	effectOriginalAnchorPoint : null,
	effectOriginalFillColor : null,
	effectOriginalStrokeColor : null,
	effectOriginalShadowColor : null,
	effectOriginalShadowOffset : null,
	effectOriginalShadowBlur : null,
	effect_type : null,
	effect : function( effect_type )	{
		if( effect_type &&
		   (
			effect_type == "Stereoscopic"	||
			effect_type == "Neon"			||
			effect_type == "Anaglyphic"		||
			effect_type == "VintageRadio"	||
			effect_type == "inset"			||
			effect_type == "shadow"			||
			effect_type == "shadow2"		||
			effect_type == "shadow3D"	)
		) {this.effect_type = effect_type;}
		return this;
	},
	effectBackup : function()	{
		//backup original
		if( this.effectOriginal_getFlg ) {
			this.effectOriginal_getFlg = false;
			this.effectOriginalAnchorPoint = [].concat(this.getAnchorPoint());
			this.effectOriginalFillColor = [].concat(this.getFillColor());
			this.effectOriginalStrokeColor = [].concat(this.getStrokeColor());
			this.effectOriginalShadowColor = [].concat(this.getShadowColor());
			this.effectOriginalShadowOffset = this.getShadowOffset();
			this.effectOriginalShadowBlur = this.getShadowBlur();
		}
//		//restor original
//		if( !this.effectOriginal_getFlg ) {
//			this.effectOriginal_getFlg = ture;
//			this.setAnchorPoint(this.effectOriginalAnchorPoint);
//			this.setFillColor(this.effectOriginalFillColor);
//			this.setStrokeColor(this.effectOriginalStrokeColor);
//			this.setShadowColor(this.effectOriginalShadowColor);
//			this.setShadowOffset(this.effectOriginalShadowOffset.x,this.effectOriginalShadowOffset.y);
//			this.setShadowBlur(this.effectOriginalShadowBlur);
//		}
	},
	effectLoop : function()	{
		this.effectBackup();
		var	loop = 1;
		switch ( this.effect_type ) {
		case "Stereoscopic":
			loop = 3;
			break;
		case "Neon":
			loop = 9;
			break;
		case "Anaglyphic":
			loop = 2;
			break;
		case "VintageRadio":
			if( this.effectOriginalShadowOffset ) {
				var	x = Math.abs(this.effectOriginalShadowOffset.x);
				var	y = Math.abs(this.effectOriginalShadowOffset.y);
				loop = Math.min(x,y)+1;
			}
			loop = ( loop > 1 ) ? loop : 3;
			if( !(loop%2) ) loop++;	//奇数へ
			break;
		case "inset":
			loop = 2;
			break;
		case "shadow":
			loop = 1;
			break;
		case "shadow2":
			loop = 2;
			break;
		case "shadow3D":
			if( this.effectOriginalShadowOffset ) {
				var	x = Math.abs(this.effectOriginalShadowOffset.x);
				var	y = Math.abs(this.effectOriginalShadowOffset.y);
				loop = Math.min(x,y)+1;
			}
			loop = ( loop > 1 ) ? loop : 5;
			break;
		default:
			break;
		}
		return loop;
	},
	effectDo : function( ite )	{
		this.effectBackup();
		switch ( this.effect_type ) {
		case "Stereoscopic":
			this.stereoscopicEffect( ite );
			break;
		case "Neon":
			this.neonEffect( ite );
			break;
		case "Anaglyphic":
			this.anaglyphicEffect( ite );
			break;
		case "VintageRadio":
			this.vintageRadioEffect( ite );
			break;
		case "inset":
			this.insetEffect( ite );
			break;
		case "shadow":
			this.shadowEffect( ite );
			break;
		case "shadow2":
			this.shadow2Effect( ite );
			break;
		case "shadow3D":
			this.shadow3DEffect( ite );
			break;
		default:
			break;
		}
		return this;
	},
	//-------------------------------------------------------------------------
	stereoscopicEffect : function( ite )			{
	//最初に r b の成分で文字を書く
	//次に g の成分で文字を書く
	//このとき、文字はずらして描く
		//元の位置からチョットずらす
		var	x,y;
			 if( ite == 0 )	x = -1;
		else if( ite == 1 )	x =  1;
		else				x =  0;
		y = 0;
		this.setTranslate(
			[this.effectOriginalAnchorPoint[0]+x*3
			,this.effectOriginalAnchorPoint[1]+y*3]);
		if( ite == 0 )	{
			this.setFillColor(CanvasObject.to_rgb_arr("red"));
		}else if( ite == 1 ) {
			this.setFillColor(CanvasObject.to_rgb_arr("cyan"));
		}else {
			this.setFillColor(CanvasObject.to_rgb_arr("#000"));
		}

		this.setStrokeColor([null,null,null,0]);
		//影を消す
		this.setShadowColor([null,null,null,0]);
		this.setShadowOffset(0,0);	//影オフセット
		this.setShadowBlur(0);		//影ぼかしレベル
		return this;
	},
	//-------------------------------------------------------------------------
	neonEffect : function( ite )			{
		var	color, blur;
		if( ite == 0 )		{blur=10	,color = "#fff";
		}else if( ite == 1 ){blur=20	,color = "#fff";
		}else if( ite == 2 ){blur=30	,color = "#fff";
		}else if( ite == 3 ){blur=40	,color = "#ff00de";		//背景[29,3,10,1]だと綺麗
		}else if( ite == 4 ){blur=70	,color = "#ff00de";
		}else if( ite == 5 ){blur=80	,color = "#ff00de";
		}else if( ite == 6 ){blur=100	,color = "#ff00de";
		}else if( ite == 7 ){blur=150	,color = "#ff00de";
		}else				{blur=0		,color = "#fff";
		}
		if( 0 <= ite && ite < 8 ) {
//			//影のみ描く
//			//canvas の左枠の外へ移動する
//			var	ss = this.getxywh();
//			var	anchorPoint_2
//			= [-ss.width-this.effectOriginalAnchorPoint[0]-blur*2
//			  ,			 this.effectOriginalAnchorPoint[1]];
//			this.setTranslate(anchorPoint_2);
//			//canvas の左枠の外から元の位置の場所へ影を伸ばす
//			var	xx = -2*anchorPoint_2[0]-ss.width;
//			this.setShadowOffset(xx,0);				//影オフセット

			this.setShadowColor(CanvasObject.to_rgb_arr(color));
			this.setShadowBlur(blur);
		}else{
//			//元の位置、色 に戻す
//			if( this.effectOriginalAnchorPoint ) {
//				this.setTranslate(this.effectOriginalAnchorPoint);
//			}
			this.setFillColor  (CanvasObject.to_rgb_arr(color));
			//影を消す
			this.setShadowColor([null,null,null,0]);
			this.setShadowOffset(0,0);	//影オフセット
			this.setShadowBlur(0);		//影ぼかしレベル
		}

		this.setStrokeColor([null,null,null,0]);
		return this;
	},
	//-------------------------------------------------------------------------
	anaglyphicEffect : function( ite )			{
	//最初に r b の成分で文字を書く
	//次に g の成分で文字を書く
	//このとき、文字はずらして描く
		//元の位置からチョットずらす
		var	max = this.effectLoop()-1;
		var	x=1,y=-1;
		if( this.effectOriginalShadowOffset ) {
			x = (this.effectOriginalShadowOffset.x>0) ?  1
			  : (this.effectOriginalShadowOffset.x<0) ? -1 : 0;
			y = (this.effectOriginalShadowOffset.y>0) ?  1
			  : (this.effectOriginalShadowOffset.y<0) ? -1 : 0;
		}
		if( x == 0 && y == 0 ) x=1,y=-1;
		this.setTranslate(
			[this.effectOriginalAnchorPoint[0]+x*3*(max-ite)
			,this.effectOriginalAnchorPoint[1]+y*3*(max-ite)]);

		var	r_Color = CanvasObject.to_rgb_arr(this.effectOriginalShadowColor);
		var	b_Color = CanvasObject.to_rgb_arr(this.effectOriginalFillColor);

		if( r_Color[0] == 0 )	r_Color[0] = b_Color[0];
		if( b_Color[2] == 0 )	b_Color[2] = r_Color[2];
		b_Color[0] = 0;	// r を落とす
		b_Color[1] = 0;	// g を落とす
		r_Color[1] = 0;	// g を落とす
		r_Color[2] = parseInt(r_Color[2]*0.5);	// b を落とす
		r_Color[3] = b_Color[3] = 0.5;

		if( !(ite%2) ) {
			this.setFillColor(r_Color);//影の色
		}else{
			this.setFillColor(b_Color);//影の色
		}

		this.setStrokeColor([null,null,null,0]);
		//影を消す
		this.setShadowColor([null,null,null,0]);
		this.setShadowOffset(0,0);	//影オフセット
		this.setShadowBlur(0);		//影ぼかしレベル
		return this;
	},
	//-------------------------------------------------------------------------
	vintageRadioEffect : function( ite )			{
	//影を文字の色にして、位置を2pxずつずらしながら、明暗交互に
	//文字を書く。これを影とする。
	//その後、通常の文字を影なしで指定位置に書く。
	//影だけ描画し、後から影なし文字のみ描画する手法

		var	max = this.effectLoop()-1;
		if( 0 <= ite && ite < max ) {
			//元の位置からチョットずらす
			var	x=1,y=-1;
			if( this.effectOriginalShadowOffset ) {
				x = (this.effectOriginalShadowOffset.x>0) ?  1
				  : (this.effectOriginalShadowOffset.x<0) ? -1 : 0;
				y = (this.effectOriginalShadowOffset.y>0) ?  1
				  : (this.effectOriginalShadowOffset.y<0) ? -1 : 0;
			}
			if( x == 0 && y == 0 ) x=1,y=-1;
			this.setTranslate(
				[this.effectOriginalAnchorPoint[0]+x*(2*(max-ite)+1)
				,this.effectOriginalAnchorPoint[1]+y*(2*(max-ite)+1)]);

			var	darkColor = CanvasObject.to_rgb_arr(this.effectOriginalShadowColor);
			if( !isInt(darkColor[0]) ) {
				darkColor = CanvasObject.to_rgb_arr(this.effectOriginalFillColor);
			}

			var	brightColor = CanvasObject.to_rgb_arr(this.effectOriginalFillColor);
			if( !isInt(brightColor[0]) ) {
				brightColor = darkColor;
			}
			brightColor[0] -= (brightColor[0]-darkColor[0])*0.5;
			brightColor[1] -= (brightColor[1]-darkColor[1])*0.5;
			brightColor[2] -= (brightColor[2]-darkColor[2])*0.5;

			if( !(ite%2) ) {
				this.setFillColor(darkColor);//影の色
			}else{
				this.setFillColor(brightColor);//影の色
			}

			this.setStrokeColor([null,null,null,0]);
			//影を消す
			this.setShadowColor([null,null,null,0]);
			this.setShadowOffset(0,0);	//影オフセット
			this.setShadowBlur(0);		//影ぼかしレベル
		}else if( ite == max ) {
			//元の位置、色 に戻す
			this.setTranslate(this.effectOriginalAnchorPoint);
			this.setFillColor(this.effectOriginalFillColor);

			this.setStrokeColor([null,null,null,0]);
			//影を消す
			this.setShadowColor([null,null,null,0]);
			this.setShadowOffset(0,0);	//影オフセット
			this.setShadowBlur(0);		//影ぼかしレベル
		}
		return this;
	},
	//-------------------------------------------------------------------------
	insetEffect : function( ite )			{
	//本来指定されたところに、文字を出力しないで、
	//canvasの左の枠外に文字を出力する。(つまり、出さない。)
	//そのかわり、その文字の影を指定されたところまで伸ばして
	//影だけを出力する。
	//[blur]が指定されている場合は影だけ描画する手法
		if( ite == 0 ) {
			//影のみ描く
			//canvas の左枠の外へ移動する
			var	ss = this.getxywh();
			var	anchorPoint_2
			= [-ss.width-this.effectOriginalAnchorPoint[0]-this.effectOriginalShadowBlur*2
			  ,			 this.effectOriginalAnchorPoint[1]];
			this.setTranslate(anchorPoint_2);

			//影の色が指定されていない場合、fillColorを使う
			var	shadowColor = this.effectOriginalShadowColor;
			if(	( Array.isArray(shadowColor) &&
				shadowColor[3] == 0.0)	||
				!shadowColor ||
				( shadowColor &&
				  shadowColor.length == 0 ) ) {
				this.setShadowColor(this.effectOriginalFillColor);//影の色
			}else{
				this.setShadowColor(this.effectOriginalShadowColor);//影の色
			}
			this.setShadowBlur(1);				//影ぼかしレベル
			//canvas の左枠の外から元の位置の場所へ影を伸ばす.
			//ちょっと真下にも伸ばす
			var	xx = -2*anchorPoint_2[0]-ss.width;
			this.setShadowOffset(xx,1);				//影オフセット

			//canvas の左枠の外だが、色をなくす
			this.setFillColor([null,null,null,0]);
			this.setStrokeColor([null,null,null,0]);
		}else if( ite == 1 ) {
			//元の位置、色 に戻す
			if( this.effectOriginalAnchorPoint ) {
				this.setTranslate(this.effectOriginalAnchorPoint);
			}
			var	fillColor = this.effectOriginalFillColor;
			if(	( Array.isArray(fillColor) &&
				fillColor[3] == 0.0)	||
				!fillColor ||
				( fillColor &&
				  fillColor.length == 0 ) ) {
				this.setFillColor(this.effectOriginalShadowColor);
			}else{
				this.setFillColor(this.effectOriginalFillColor);
			}
			//影を消す
			this.getShadowColor([null,null,null,0]);
			this.setShadowOffset(0,0);
			this.setShadowBlur(0);
		}
		return this;
	},
	//-------------------------------------------------------------------------
	shadowEffect : function( ite )			{
	//本来指定されたところに、文字を出力しないで、
	//canvasの左の枠外に文字を出力する。(つまり、出さない。)
	//そのかわり、その文字の影を指定されたところまで伸ばして
	//影だけを出力する。
	//[blur]が指定されている場合は影だけ描画する手法
		if( ite == 0 ) {
			//影のみ描く
			//canvas の左枠の外へ移動する
			var	ss = this.getxywh();
			var	anchorPoint_2
			= [-ss.width-this.effectOriginalAnchorPoint[0]-this.effectOriginalShadowBlur*2
			  ,			 this.effectOriginalAnchorPoint[1]];
			this.setTranslate(anchorPoint_2);

			//影の色が指定されていない場合、fillColorを使う
			var	shadowColor = this.effectOriginalShadowColor;
			if(	( Array.isArray(shadowColor) &&
				shadowColor[3] == 0.0)	||
				!shadowColor ||
				( shadowColor &&
				  shadowColor.length == 0 ) ) {
				this.setShadowColor(this.effectOriginalFillColor);//影の色
			}
			if( this.super.shadow_blur == 0 ) {
				this.setShadowBlur(10);				//影ぼかしレベル
			}
			//canvas の左枠の外から元の位置の場所へ影を伸ばす
			var	xx = -2*anchorPoint_2[0]-ss.width;
			this.setShadowOffset(xx,0);				//影オフセット

			//canvas の左枠の外だが、色をなくす
			this.setFillColor([null,null,null,0]);
			this.setStrokeColor([null,null,null,0]);
		}
		return this;
	},
	//-------------------------------------------------------------------------
	shadow2Effect : function( ite )			{
	//shadowEffectを行った後、影の上から通常の文字を書く
	//[blur]が指定されている場合は影だけ描画し、後から影なし文字のみ描画する手法
		if( ite == 0 ) {
			//影のみ描く
			this.shadowEffect(ite);
		}else if( ite == 1 ) {
			//元の位置、色 に戻す
			if( this.effectOriginalAnchorPoint ) {
				this.setTranslate(this.effectOriginalAnchorPoint);
			}
			var	fillColor = this.effectOriginalFillColor;
			if(	( Array.isArray(fillColor) &&
				fillColor[3] == 0.0)	||
				!fillColor ||
				( fillColor &&
				  fillColor.length == 0 ) ) {
				this.setFillColor(this.effectOriginalShadowColor);
			}else{
				this.setFillColor(this.effectOriginalFillColor);
			}
			this.setFillColor([null,null,null,1]);

			//影を消す
			this.getShadowColor([null,null,null,0]);
			this.setShadowOffset(0,0);
			this.setShadowBlur(0);
		}
		return this;
	},
	//-------------------------------------------------------------------------
	shadow3DEffect : function( ite )			{
	//影を文字の色にして、位置を1pxずつずらしながら
	//文字を書く。これを影とする。
	//その後、通常の文字を影なしで指定位置に書く。
	//ite	: ユーザは true / false を指定する
	//				: 描画では、 1～3Dの浮き上がり度まで 指定することで影を書く
	//				  最後に 未指定で通常の文字を書く
	//影だけ描画し、後から影なし文字のみ描画する手法

		var	max = this.effectLoop()-1;
		if( 0 <= ite && ite < max ) {
			//元の位置からチョットずらす
			var	x=1,y=1;
			if( this.effectOriginalShadowOffset ) {
				x = (this.effectOriginalShadowOffset.x>0) ?  1
				  : (this.effectOriginalShadowOffset.x<0) ? -1 : 0;
				y = (this.effectOriginalShadowOffset.y>0) ?  1
				  : (this.effectOriginalShadowOffset.y<0) ? -1 : 0;
			}
			if( x == 0 && y == 0 ) x=1,y=1;
			this.setTranslate(											//setTranslateなら描画できるsetAnchorPointはできない？
				[this.effectOriginalAnchorPoint[0]+x*(max-ite)
				,this.effectOriginalAnchorPoint[1]+y*(max-ite)]);
			//影の色が指定されていない場合、strokeColorを使う
			var	shadowColor = this.effectOriginalShadowColor;
			if(	( Array.isArray(shadowColor) &&
				shadowColor[3] == 0.0)	||
				!shadowColor ||
				( shadowColor &&
				  shadowColor.length == 0 ) ) {
				this.setFillColor(this.effectOriginalStrokeColor);//影の色
			}else{
				this.setFillColor(this.effectOriginalShadowColor);//影の色
			}

			this.setStrokeColor([null,null,null,0]);
			//影を消す
			this.setShadowColor([null,null,null,0]);
			this.setShadowOffset(0,0);	//影オフセット
			this.setShadowBlur(0);		//影ぼかしレベル
		}else if( ite == max ) {
			//元の位置、色 に戻す
			this.setTranslate(this.effectOriginalAnchorPoint);
			this.setFillColor(this.effectOriginalFillColor);

			this.setStrokeColor([null,null,null,0]);
			//影を消す
			this.setShadowColor([null,null,null,0]);
			this.setShadowOffset(0,0);	//影オフセット
			this.setShadowBlur(0);		//影ぼかしレベル
		}
		return this;
	},
	//-------------------------------------------------------------------------
	SEQUENCE:[0],
	OBJECT_NAME: "",
	CLASS_NAME: "CanvasObject.shape.private_base"
});
CanvasObject.shape.private_base.prototype.toString = function () {
	var	str = "["+this.getName()+"]" + "\n";
	str += "class name ["+this.CLASS_NAME+"]" + "\n";
	str += "anchor point "+"\t"+Array_prototype_toCoordinatesString(this.anchor_point) + "\n";
	if( this.bind_to_object ) {
		str += " bindding to  [" + this.bind_to_object.getName() + "]\n";
	}
	if( this.bind_points_set_link_global.length > 0 ) {
		str += " bind point";
		for(var	idx=0;idx<this.bind_points_set_link_global.length;idx++) {
			if(idx!=0)	str += "\t";
			str += "\t"
			+Array_prototype_toCoordinatesString(this.bind_points_set_link_global[idx]) + "\n";
		}
	}
	str += "   layer  "+this.getLayer() + "\n";
	if(this.scaleMagnification_x !=1.0 || this.scaleMagnification_y !=1.0) {
		str += "         scale  ["+this.scaleMagnification_x.round(2)
							+", "+this.scaleMagnification_y.round(2)+"]"+ "\n";
	}
	if(this.rotationAngle ) {
		str += "        rotate   "
		+String((this.rotationAngle%360).round(2)).lpad(6)+" [degrees]" + "\n";
	}
	if( this.ptn_image.length ) {
		str += "  pattern file  ["+this.ptn_image+"] "+this.repetition + "\n";
	}else if( Array.isArray(this.fill_color) ){
		str += "    fill color  "+Array_prototype_toColorString(this.fill_color) + "\n";
	}else{
		str += this.fill_color;
	}
	if( Array.isArray(this.stroke_color) ){
		str += "  stroke color  "+Array_prototype_toColorString(this.stroke_color) + "\n";
	}else{
		str += this.stroke_color;
	}
	if( this.shadow_offsetX != 0 ||
		this.shadow_offsetY != 0 ||
		this.shadow_blur != 0 ) {
		if( Array.isArray(this.shadow_color) ){
			str += "  shadow color "+Array_prototype_toColorString(this.shadow_color) + "\n";
		}else{
			str += this.shadow_color;
		}
		str += "  shadow length ("+Math.floor(this.shadow_offsetX)
							+", "+Math.floor(this.shadow_offsetY)+")" + "\n";
		str += "  shadow blur  "+Math.floor(this.shadow_blur) + "\n";
	}
	return	str;
}

/* ======================================================================
	CanvasObject/creat_shape.js
   ====================================================================== */
CanvasObject.creat_shape = {
	//function that calculates julian date
	julday : function (year, month, day) {
		if (year < 0) { year ++; }
		var	jy = parseInt(year);
		var	jm = parseInt(month) +1;
		if (month <= 2) {jy--;	jm += 12;	}
		var	jul = Math.floor(365.25 *jy) + Math.floor(30.6001 * jm) + parseInt(day) + 1720995;
		if (day+31*(month+12*year) >= (15+31*(10+12*1582))) {
			var	ja = Math.floor(0.01 * jy);
			jul = jul + 2 - ja + Math.floor(0.25 * ja);
		}
		return jul;
	},
	//function that calculates the moon phase given a certain day
	// 0～30の範囲の値を返す
	moonPhaseCalc : function (year,month,day) {
		var	n = Math.floor(12.37 * (year -1900 + ((1.0 * month - 0.5)/12.0)));
		var	RAD = 3.14159265/180.0;
		var	t = n / 1236.85;
		var	t2 = t * t;
		var	as = 359.2242 + 29.105356 * n;
		var	am = 306.0253 + 385.816918 * n + 0.010730 * t2;
		var	xtra = 0.75933 + 1.53058868 * n + ((1.178e-4) - (1.55e-7) * t) * t2;
			xtra += (0.1734 - 3.93e-4 * t) * Math.sin(RAD * as) - 0.4068 * Math.sin(RAD * am);
		var	i = (xtra > 0.0 ? Math.floor(xtra) :	Math.ceil(xtra - 1.0));
		var	j1 = CanvasObject.creat_shape.julday(year,month,day);
		var	jd = (2415020 + 28 * n) + i;
		return (j1-jd + 30)%30;
	},
	//-------------------------------------------------------------------------
	//	点の多角形に対する内外判定 交差数判定 ( Crossing Number Algorithm )
	//	2次元平面上に存在する任意の点Pと多角形Tについて、点Pが多角形Tの内側に
	//	いるか外側にいるかを判定する。
	//	http://www.nttpc.co.jp/company/r_and_d/technology/number_algorithm.html
	//	http://geomalgorithms.com/a03-_inclusion.html
	//
	//	点Pから伸びる半直線の水平線Rが多角形Tの辺を交差する数(cn)で判定します。
	//	cnが奇数ならば点Pは多角形Tの内側に、
	//	逆に偶数または0ならば外側にいると判定します。
	//	ルール1.  上向きの辺は、開始点を含み終点を含まない。
	//	ルール2.  下向きの辺は、開始点を含まず終点を含む。
	//	ルール3.  水平線Rと辺が水平でない(がRと重ならない)。
	//	ルール4.  水平線Rと辺の交点は厳密に点Pの右側になくてはならない。
	//-------------------------------------------------------------------------
	crossing_number : function ( point, polygon ) {
		var	cn = 0;
		var	add_flg=false;
		if(	polygon[0][0] != polygon[polygon.length-1][0] ||
			polygon[0][1] != polygon[polygon.length-1][1] ){
		//多角形が閉じていない場合は最後に始点を加えて判定する
			polygon.push(polygon[0]);
			add_flg=true;

		}
		for(var	idx=0;idx<polygon.length-1;idx++){
			// 上向きの辺。点Pがy軸方向について、始点と終点の間にある。
			// ただし、終点は含まない。(ルール1)
			if( ((polygon[idx][1] <= point[1]) &&
				(polygon[idx+1][1] > point[1]))
			// 下向きの辺。点Pがy軸方向について、始点と終点の間にある。
			// ただし、始点は含まない。(ルール2)
				|| ((polygon[idx][1] > point[1]) &&
					(polygon[idx+1][1] <= point[1])) ){
			// ルール1,ルール2を確認することで、ルール3も確認できている。

				// 辺は点pよりも右側にある。ただし、重ならない。(ルール4)
				// 辺が点pと同じ高さになる位置を特定し、
				// その時のxの値と点pのxの値を比較する。
				var	vt = (point[1] - polygon[idx][1])
						/ (polygon[idx+1][1] - polygon[idx][1]);
				if(point[0] < (polygon[idx][0]
							+ (vt * (polygon[idx+1][0] - polygon[idx][0])))){
					++cn;
				}
			}
		}
		if( add_flg )polygon.pop();
		return cn;
	},
	//-------------------------------------------------------------------------
	//	点の多角形に対する内外判定 回転数判定 ( Winding Number Algorithm )
	//
	//	多角形Tが点Pの周りを回転した数(wn)で判定します。
	//	wnが0である時に、すなわち多角形Tが点Pの周りを取り囲んでいない時、
	//	外側、それ以外の時は、内側にいると判定します。
	//	Crossing Number Algorithmに
	//	ルール5.  上向きの辺と交差する場合、を+1する。
	//	ルール6.  下向きの辺と交差する場合、を-1する。
	//-------------------------------------------------------------------------
	winding_number : function ( point, polygon ) {
		var	wn = 0;
		var	add_flg=false;
		if(	polygon[0][0] != polygon[polygon.length-1][0] ||
			polygon[0][1] != polygon[polygon.length-1][1] ){
		//多角形が閉じていない場合は最後に始点を加えて判定する
			polygon.push(polygon[0]);
			add_flg=true;
		}
		for(var	idx=0;idx<polygon.length-1;idx++){
			// 上向きの辺、下向きの辺によって処理が分かれる。
			// 上向きの辺。点Pがy軸方向について、始点と終点の間にある。
			// ただし、終点は含まない。(ルール1)
			if ( (polygon[idx][1] <= point[1]) &&
				(polygon[idx+1][1] > point[1]) ) {
				// 辺は点pよりも右側にある。ただし、重ならない。(ルール4)
				// 辺が点pと同じ高さになる位置を特定し、その時のxの値と
				// 点pのxの値を比較する。
				var	vt = (point[1] - polygon[idx][1])
						/ (polygon[idx+1][1] - polygon[idx][1]);
				if(point[0] < (polygon[idx][0]
							+ (vt * (polygon[idx+1][0] - polygon[idx][0])))){

					++wn;  //ここが重要。上向きの辺と交差した場合は+1

				}
			}
			// 下向きの辺。点Pがy軸方向について、始点と終点の間にある。
			// ただし、始点は含まない。(ルール2)
			else if ( (polygon[idx][1] > point[1]) &&
					(polygon[idx+1][1] <= point[1]) ) {
				// 辺は点pよりも右側にある。ただし、重ならない。(ルール4)
				// 辺が点pと同じ高さになる位置を特定し、その時のxの値と
				// 点pのxの値を比較する。
				var	vt = (point[1] - polygon[idx][1])
						/ (polygon[idx+1][1] - polygon[idx][1]);
				if(point[0] < (polygon[idx][0]
							+ (vt * (polygon[idx+1][0] - polygon[idx][0])))){

					--wn;  //ここが重要。下向きの辺と交差した場合は-1

				}
			}
			// ルール1,ルール2を確認することで、ルール3も確認できている。
		}
		if( add_flg )polygon.pop();
		return wn;
	},
	//-------------------------------------------------------------------------
	//	円周上の点A,B(radius,angle)の線分ABがangleの動径と交差する点を
	//	Cとしたとき中心Oから点Cまでの距離fを算出する
    //
	//                                                   正N角形の内角
	//	                                   A      ∠OAB= ───────
	//	                                   *                   2
	//	                                  /|\             1          360°
	//	                                 / | \         = ─ ( 180°- ── )
	//	                                /  |  \           2           N
	//	       A                       /   |   \
	//	      ,'.                     /    |  ,-~`D ∠ODA=90°
	//	    ,' | `.C                 /  f  *~`
	//	  ,'   | / `.      ∠AOC=θ /  ,-~`|C
	//	,'     |/____`. B          /_~`    |
	//	\      O      /          O*'       |
	//	 \           /             \       |
	//	  \         /               \      |
	//	   \_______/                 \     |
	//	                              \    |
	//	                               \   |
	//	                                \  |
	//	     図1                         \ |
	//	                                  \|
	//	                                   *
	//	                                   B
    //
	//                                  図2
    //
    //  ※図2は図1の拡大図
	//
    //
	//	線分 OC の延長線上に、∠ODAが直角∟となる点Dを取る。
	//	線分 OA = OB = radius = R
	//	    ∠AOC = θ
	//	    0 ≦ θ ≦ 360°/N      (N:正N角形の角数)
	//	f = OC = OD - DC であるため、OD,DCを求める。
	//	ODについて
	//	    OD = OA x cosθ = Rcosθ
	//	DCについて
	//	    DC = AD x tan(∠CAD)
	//	       AD = OA x sinθ = Rsinθ
	//	    ∠CAD = ∠OAD - ∠OAB
	//	                                           2
	//	                            180°x ( 1 - ── )
	//	                                           N
	//	          = (90°-θ)  -   ──────────
	//	                                     2
    //
	//	                   180°
	//	          = -θ +  ──
	//	                    N
	//	よって                              180°
	//	  OC = Rcosθ - Rsinθ× tan(-θ +  ── )
	//                                       N
    //
	radius_calc : function ( radius, radian, vertices ) {
		radian = radian%(Math.PI/vertices);	//0°≦θ≦360°/N へ
		return ( radius*Math.cos(radian)
			- ( radius*Math.sin(radian)
				* Math.tan( -radian + Math.PI/vertices) ));
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//正多角形・星・歯車・円など の形づくる点を生成する
	//
	//	[概要]
	//	centroidを中心とする円(弧)を基準にpolygonの点を作成します。
	//	円(弧)は指定した角度の範囲で描画します。
	//	円(弧)は外円と内円を指定することで、ドーナツ形状も作成できます。
	//	内円は省略できます。
	//	円(弧)の開始角度の0°はy軸上の点になります。
	//	外円、内円をA:Bの割合でポイントして、N回繰り返すことで様々な形を作る
	//	ことができます。
	//	例えば、
	//		A:B=1:1 で 5回繰り返すと、星型
	//		A:B=2:2 で 4回以上繰り返すと、歯車
	//		A:B=1:0 で 3回以上繰り返すと、正多角形
	//		A:B=1:0 で 2πr繰り返すと、円(円周で360°を分割する)
	//
	//	[引数]
	//	( 1)centroid		:	点の重心座標 (nullのときは(0,0)を重心とした
	//							座標を生成する)
	//	[外円：ドーナツの外側に相当]
	//	( 2)o_convex_ratio	:	外円:凸数の割合
	//	( 3)o_concave_ratio	:	外円:凹数の割合
	//	( 4)o_repetition	:	外円:凹:凸(o_convex_ratio:o_concave_ratio)を
	//								 円周上での繰り返し回数
	//	( 5)o_radius		:	外円:半径 (凸部の半径に相当)
	//							[配列(外円が楕円)の場合] [ long_axis, short_axis ]
	//							[値(外円が円)の場合]       long_axis = short_axis = o_radius
	//	( 6)o_radius_ratio	:	外円:凹の窪みの o_radius に対する割合
	//								 (凹部の半径に相当)
	//							[配列(外円が楕円)の場合] [ long_axis_ratio, short axis_ratio ]
	//							[値(外円が円)の場合]       long_axis_ratio = axis_ratio = o_radius_ratio
	//	[内円：ドーナツの内側に相当]
	//		※ i_radius=nullの場合は内円は描画しない
	//		※ i_radius 以外の内円のパラメータが省略された場合は外円の
	//					パラメータを使用する
	//	( 7)i_convex_ratio	:	内円:凸数の割合
	//	( 8)i_concave_ratio	:	内円:凹数の割合
	//	( 9)i_repetition	:	内円:凹:凸(i_convex_ratio:i_concave_ratio)
	//								 を円周上での繰り返し回数
	//	(10)i_radius		:	内円:半径 (凸部の半径に相当)
	//							[配列(外円が楕円)の場合] [ long_axis, short_axis ]
	//							[値(外円が円)の場合]       long_axis = short_axis = i_radius
	//	(11)i_radius_ratio	:	内円:凹の窪みの i_radius に対する割合
	//								 (凹部の半径に相当)
	//							[配列(外円が楕円)の場合] [ long_axis_ratio, short axis_ratio ]
	//							[値(外円が円)の場合]       long_axis_ratio = axis_ratio = i_radius_ratio
	//	[円弧の描画範囲]
	//		※ nullの場合は、円(0°～360°)とする
	//	(12)start_angle		:	円弧の描画開始地点 (nullの場合は 0 とする)
	//	(13)end_angle		:	円弧の描画終了地点 (nullの場合は 360 とする)
	//	(14)roundness		:	丸め度(頂点の曲率半径を指定することで丸めを
	//							描画する) (nullの場合は0とする)
	//	(15)anticlockwise	:	円弧の作成方向を反時計回り(true)、または、
	//							時計回り(false)で指定(初期値はfalse)
	//
	//[課題]
	//	円は問題ないが、頂点をも図形(例えば５角形)などは10°～20°だと
	//	頂点がないため、pointが角納されない。
	//	よって、pointsの戻り値が０個となる.
	//
	//-------------------------------------------------------------------------
	regular_polygon_base : function (
		  centroid
		, o_convex_ratio, o_concave_ratio, o_repetition, o_radius, o_radius_ratio
		, i_convex_ratio, i_concave_ratio, i_repetition, i_radius, i_radius_ratio
		, start_angle, end_angle
		, roundness, anticlockwise ) {

		var	center = [0,0];
		CanvasObject.supplement_input_xy_data(center, centroid);
		//	[外円：ドーナツの外側に相当]
		if( isFloat(o_convex_ratio) )			o_convex_ratio = parseInt(o_convex_ratio);
		else									o_convex_ratio = 1;
		if( isFloat(o_concave_ratio) )			o_concave_ratio = parseInt(o_concave_ratio);
		else									o_concave_ratio = 0;
		if( isFloat(o_repetition) )				o_repetition  = parseInt(o_repetition);
		else									o_repetition  = 3;
		var	o_long_axis=1.0, o_short_axis=1.0;
		if( Array.isArray( o_radius ) ) {
		//配列(楕円)の場合
			if( o_radius.length > 0 ) {
				if( isFloat(o_radius[0]) )		o_long_axis = parseFloat(o_radius[0]);
				else							o_long_axis = 1.0;
			}
			if( o_radius.length > 1 ) {
				if( isFloat(o_radius[1]) )		o_short_axis = parseFloat(o_radius[1]);
				else							o_short_axis = o_long_axis;
			}else								o_short_axis = o_long_axis;
		}else{
		//値(円)の場合
			if( isFloat(o_radius) )				o_radius = parseFloat(o_radius);
			else								o_radius = 1.0;
												o_long_axis = o_short_axis = o_radius;
		}
		var	o_long_axis_ratio=1.0, o_short_axis_ratio=1.0;
		if( Array.isArray( o_radius_ratio ) ) {
		//配列(楕円)の場合
			if( o_radius_ratio.length > 0 ) {
				if( isFloat(o_radius_ratio[0]) )o_long_axis_ratio = parseFloat(o_radius_ratio[0]);
				else							o_long_axis_ratio = 1.0;
			}
			if( o_radius_ratio.length > 1 ) {
				if( isFloat(o_radius_ratio[1]) )o_short_axis_ratio = parseFloat(o_radius_ratio[1]);
				else							o_short_axis_ratio = o_long_axis_ratio;
			}else								o_short_axis_ratio = o_long_axis_ratio;
		}else{
		//値(円)の場合
			if( isFloat(o_radius_ratio) )		o_radius_ratio = parseFloat(o_radius_ratio);
			else								o_radius_ratio = 1.0;
												o_long_axis_ratio = o_short_axis_ratio = o_radius_ratio;
		}
		//	[内円：ドーナツの内側に相当]
		if( isFloat(i_convex_ratio) )			i_convex_ratio = parseInt(i_convex_ratio);
		else									i_convex_ratio = o_convex_ratio;
		if( isFloat(i_concave_ratio) )			i_concave_ratio = parseInt(i_concave_ratio);
		else									i_concave_ratio = o_concave_ratio;
		if( isFloat(i_repetition) )				i_repetition  = parseInt(i_repetition);
		else									i_repetition  = o_repetition;
		var	i_long_axis=0.0, i_short_axis=0.0;
		if( Array.isArray( i_radius ) ) {
		//配列(楕円)の場合
			if( i_radius.length > 0 ) {
				if( isFloat(i_radius[0]) )		i_long_axis = parseFloat(i_radius[0]);
				else							i_long_axis = 1.0;
			}
			if( i_radius.length > 1 ) {
				if( isFloat(i_radius[1]) )		i_short_axis = parseFloat(i_radius[1]);
				else							i_short_axis = i_long_axis;
			}else								i_short_axis = i_long_axis;
		}else{
		//値(円)の場合
			if( isFloat(i_radius) )				i_radius = parseFloat(i_radius);
			else								i_radius = 0.0;
												i_long_axis = i_short_axis = i_radius;
		}
		var	i_long_axis_ratio=o_long_axis_ratio, i_short_axis_ratio=o_short_axis_ratio;
		if( Array.isArray( i_radius_ratio ) ) {
		//配列(楕円)の場合
			if( i_radius_ratio.length > 0 ) {
				if( isFloat(i_radius_ratio[0]) )i_long_axis_ratio = parseFloat(i_radius_ratio[0]);
				else							i_long_axis_ratio = o_long_axis_ratio;
			}
			if( i_radius_ratio.length > 1 ) {
				if( isFloat(i_radius_ratio[1]) )i_short_axis_ratio = parseFloat(i_radius_ratio[1]);
				else							i_short_axis_ratio = i_long_axis_ratio;
			}else								i_short_axis_ratio = i_long_axis_ratio;
		}else{
		//値(円)の場合
			if( isFloat(i_radius_ratio) )		i_radius_ratio = parseFloat(i_radius_ratio);
			else								i_radius_ratio = o_radius_ratio;
												i_long_axis_ratio = i_short_axis_ratio = i_radius_ratio;
		}
		//	[円弧の描画範囲]
		if( isFloat(start_angle) )		start_angle = parseFloat(start_angle);
		else							start_angle = 0.0;
		var	N_times=0;
		for(;start_angle<  0;N_times++)	start_angle+=360;
		for(;start_angle>360;N_times--)	start_angle-=360;
		if( isFloat(end_angle) )		end_angle = parseFloat(end_angle)+N_times*360;
		else							end_angle = 360.0;
		if( end_angle > start_angle+360 )	end_angle = start_angle+360;
		if( start_angle > end_angle ) {
			var	wk = end_angle;
			end_angle = start_angle;
			start_angle = wk;
		}
		if( start_angle <   0 )	start_angle =   0;
		if( end_angle   > 360 )	end_angle   = 360;
		start_angle = start_angle/180*Math.PI;	//angle -> radian
		end_angle = end_angle/180*Math.PI;		//angle -> radian
		if( isFloat(roundness ) )		roundness = parseFloat(roundness);
		else							roundness = 0;
		anticlockwise = (typeof anticlockwise != "undefined" &&
						anticlockwise == true ) ? true : false;

		//	[外円：ドーナツの外側に相当]
		var	o_points = new Array();
		var	vertices = (o_convex_ratio+o_concave_ratio)*o_repetition;
		var	appendix = 0;
		//円にならない場合(弧となる場合)、扇にするため中心点を加える
		if( end_angle - start_angle < 2.0*Math.PI )	o_points.push(center);

		//正五角形などの図形で、小さい範囲でstart_angle～end_angle が
		//指定されたとき、始点・終点が描画されないと、
		//異なる図形になってしまう。
		//そのため、始点・終点を加えるようにする
		var	rad, radius, long_axis, short_axis;
		for(var	idx=-1;idx<=vertices;idx++) {
			if(idx == -1) {				//始点の場合
				rad = start_angle;
			}else if(idx == vertices){	//終点の場合
				if( end_angle - start_angle >= 2.0*Math.PI && roundness > 0 ) {
					//１周する図形で丸みを指定されている場合
					//始点＝終点になると角ばった描画になってしまうため、
					//終点は加えない
					continue;
				}
				rad = end_angle;
			}else{						//始点～終点の間の場合
				rad = (idx/vertices)*2*Math.PI;
				//重複する点は加えない
				if( rad == start_angle || rad == end_angle ) continue;
			}
			if( rad < start_angle || end_angle < rad )	continue;
				rad*= (anticlockwise) ? -1 : 1;
				rad-= Math.PI/2.0;		// y軸上がstart
				if(idx == -1) {				//始点の場合
					radius = o_short_axis
							+ (start_angle%(Math.PI/2)/(Math.PI/2))
							*(o_long_axis-o_short_axis);
					radius = CanvasObject.creat_shape.radius_calc(
						radius, start_angle, vertices );
						long_axis = short_axis =radius;
				}else if(idx == vertices){	//終点の場合
					if( idx%(o_convex_ratio+o_concave_ratio)<o_convex_ratio ) {
						long_axis = o_long_axis;
						short_axis = o_short_axis;
					}else{
						long_axis = o_long_axis*o_long_axis_ratio;
						short_axis = o_short_axis*o_short_axis_ratio;
					}
					radius = short_axis
							+ (end_angle%(Math.PI/2)/(Math.PI/2))
								*(long_axis-short_axis);
					radius = CanvasObject.creat_shape.radius_calc(
							radius, end_angle, vertices );
					long_axis = short_axis =radius;
				}else{						//始点～終点の間の場合
					if( idx%(o_convex_ratio+o_concave_ratio)<o_convex_ratio ) {
						long_axis  = o_long_axis;
						short_axis = o_short_axis;
					}else{
						long_axis  = o_long_axis*o_long_axis_ratio;
						short_axis = o_short_axis*o_short_axis_ratio;
					}
				}
				var	x = long_axis*Math.cos(rad)+center[0];
				var	y = short_axis*Math.sin(rad)+center[1];
				o_points.push([x,y,roundness]);
		}
		//	[内円：ドーナツの内側に相当]
		var	i_points = new Array();
		if( i_long_axis > 0 ) {
			var	vertices = (i_convex_ratio+i_concave_ratio)*i_repetition;
			//円にならない場合(弧となる場合)、扇にするため中心点を加える
			for(var	idx=vertices;idx>=-1;idx--) {
				if(idx == -1) {				//始点の場合
					rad = start_angle;
				}else if(idx == vertices){	//終点の場合
					if( end_angle - start_angle >= 2.0*Math.PI
						&& roundness > 0 ) {
						//１周する図形で丸みを指定されている場合
						//始点＝終点になると角ばった描画になってしまうため、
						//終点は加えない
						continue;
					}
					rad = end_angle;
				}else{						//始点～終点の間の場合
					rad = (idx/vertices)*2*Math.PI;
					//重複する点は加えない
					if( rad == start_angle || rad == end_angle ) continue;
				}
				if( rad < start_angle || end_angle < rad )	continue;
					rad*= (anticlockwise) ? -1 : 1;
					rad-= Math.PI/2.0;
					if(idx == -1) {				//始点の場合
						radius = i_short_axis
								+ (start_angle%(Math.PI/2)/(Math.PI/2))
								*(i_long_axis-i_short_axis);
						radius = CanvasObject.creat_shape.radius_calc(
							radius, start_angle, vertices );
							long_axis = short_axis =radius;
					}else if(idx == vertices){	//終点の場合
						if( idx%(i_convex_ratio+i_concave_ratio)
							< i_convex_ratio ) {
							long_axis = i_long_axis;
							short_axis = i_short_axis;
						}else{
							long_axis = i_long_axis*i_long_axis_ratio;
							short_axis = i_short_axis*i_short_axis_ratio;
						}
						radius = short_axis
								+ (end_angle%(Math.PI/2)/(Math.PI/2))
								*(long_axis-short_axis);
						radius = CanvasObject.creat_shape.radius_calc(
								radius, end_angle, vertices );
						long_axis = short_axis =radius;
					}else{						//始点～終点の間の場合
						if( idx%(i_convex_ratio+i_concave_ratio)
							< i_convex_ratio ) {
							long_axis  = i_long_axis;
							short_axis = i_short_axis;
						}else{
							long_axis  = i_long_axis*i_long_axis_ratio;
							short_axis = i_short_axis*i_short_axis_ratio;
						}
					}
					var	x = long_axis*Math.cos(rad)+center[0];
					var	y = short_axis*Math.sin(rad)+center[1];
					i_points.push([x,y,roundness]);
			}
			//円にならない場合(弧となる場合)、扇にするため中心点を加えたが、
			//(内円は逆向きである為)内円の終点に変更する
			if( end_angle - start_angle < 2.0*Math.PI &&
				i_points.length > 0 )	{
				for(var	cor=0;cor<o_points[0].length &&
							cor<i_points[i_points.length-1].length;cor++) {
					o_points[0][cor] = i_points[i_points.length-1][cor];
				}
				for(;cor<o_points[0].length;cor++) {
					o_points[0][cor] = 0.0;
				}
			}
		}
		return o_points.concat(i_points);
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//正多角形
	//	    ^             ^                        ____
	//	   / \          /   \          ,'.        /    \
	//	  /   \       /       \      ,'   `.     /      \
	//	 /     \      \       /      \     /     \      /
	//	/       \       \   /         \___/       \____/
	//	~~~~~~~~~         V
	//-------------------------------------------------------------------------
	regular_polygon : function ( xy, vertices, radius
											, roundness, anticlockwise ) {
		return CanvasObject.creat_shape.regular_polygon_base(
			  xy
			,    1,    0, vertices, radius, 0
			, null, null,     null,      0, null
			, 0, 360
			, roundness, anticlockwise );
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//星
	//                .                ,
	//             __.'.__          __/ \__
	//            '-.   .-'         \     /
	//              /.'.\           /_   _\
	//              '   '             \ /
	//                                 '
	//-------------------------------------------------------------------------
	star : function ( xy, vertices, outer_radius, inner_radius
											, roundness, anticlockwise ) {
		return CanvasObject.creat_shape.regular_polygon_base(
			  xy
			,    1,    1, vertices, outer_radius, inner_radius/outer_radius
			, null, null,     null,            0, null
			, 0, 360
			, roundness, anticlockwise );
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//歯車
    //		            __
    //		       ,. _/  \_ ,.
    //		     .'  `      `  `,
    //		   ,.,'            `.,.
    //		  /                    \
    //		  '.                  ,'
    //		 _,'                  '._
    //		[                        ]
    //		 "-.                  ,-"
    //		  ,'                  '.
    //		  \                    /
    //		   `'`,            ,'`'
    //		     '.  ,_    _,  ,`
    //		       `'  \__/  `'
    //
	//-------------------------------------------------------------------------
	gear : function ( xy, vertices, outer_radius, inner_radius, hole_radius
												, roundness, anticlockwise ) {
		return CanvasObject.creat_shape.regular_polygon_base(
			  xy
			,    2,    2, vertices, outer_radius, inner_radius/outer_radius
			, null, null,     null,            0, null
			, 0, 360
			, roundness, anticlockwise );
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//円
	//		    x  x
	//		 x        x
	//		x          x
	//		x          x
	//		 x        x
	//		    x  x
	//-------------------------------------------------------------------------
	arc : function ( xy, radius, start_angle, end_angle, anticlockwise ) {
		//円は正多角形で
		//円周に1pxごとにpointを持つことだが、実際には2,3pxでも十分円に見える
		//(dx,dy) : anchorPoint座標
		//	点が多すぎるため、1/4 する。
		//	しかし、最低でも24分割する。24に根拠はない
		if( isFloat(radius) )	radius = parseFloat(radius);
		else					radius = 1.0;
		var	repetition = radius*Math.PI;
			repetition = ( repetition > 24 ) ? repetition : 24;
		return CanvasObject.creat_shape.regular_polygon_base(
			  xy
			,    1,    0, repetition, radius, 0
			, null, null,       null,      0, null
			, start_angle, end_angle
			, 0, anticlockwise );
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//楕円
	//-------------------------------------------------------------------------
	oval : function ( xy, long_axis, short_axis, start_angle, end_angle
															, anticlockwise ) {
		if( isFloat(long_axis) )	long_axis = parseFloat(long_axis);
		else						long_axis = 1.0;
		if( isFloat(short_axis) )	short_axis = parseFloat(short_axis);
		else						short_axis = 1.0;
		var	repetition = (long_axis+short_axis)*0.5*Math.PI;
			repetition = ( repetition > 24 ) ? repetition : 24;
		return CanvasObject.creat_shape.regular_polygon_base(
			  xy
			,    1,    0, repetition, [long_axis, short_axis], 0
			, null, null,       null,      0, null
			, start_angle, end_angle
			, 0, anticlockwise );
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//四角形
	//
	//   [left]                                                         [right]
	//
	//         , -                                                  ---  - ,
	//     , '   |           line_widt                               ^   |   ' ,
	//   ,       |               |                        short_axis |   |       ,
	//  ,        |               v                                   v   |        ,
	// ,         +-------------------------------------------------------+         ,
	// ,         x  xy1                                             xy2  x<------->, long_axis
	// ,         +-------------------------------------------------------+         ,
	//  ,        |                                                       |        ,
	//   ,       |                                                       |       ,
	//     ,     |                                                       |    , '
	//       ' - ,                                                       ,  '
	//
	//	[引数]
	//	( 1)xy1				:	線の左点
	//	( 2)xy2				:	線の右点
	//	[左側の半楕円に相当]
	//	( 3)left_long_axis	:	左側の半楕円:長軸の長さ (nullの場合は 0 とする)
	//	( 4)left_short_axis	:	左側の半楕円:短軸の長さ (nullの場合は left_long_axis とする)
	//	( 5)left_repetition	:	左側の半楕円:vertex
	//	[右側の半楕円に相当]
	//	( 6)right_long_axis	:	右側の半楕円:長軸の長さ (nullの場合は 0 とする)
	//	( 7)right_short_axis:	右側の半楕円:短軸の長さ (nullの場合は right_long_axis とする)
	//	( 8)right_repetition:	右側の半楕円:vertex
	//
	//	( 9)anticlockwise	:	円弧の作成方向を反時計回り(true)、または、
	//							時計回り(false)で指定(初期値はfalse)
	//
	//-------------------------------------------------------------------------
	regular_line_base : function ( xy1, xy2, line_width
		,  left_long_axis,  left_short_axis,  left_repetition
		, right_long_axis, right_short_axis, right_repetition
		, anticlockwise ) {
		if( isFloat(line_width ) )		line_width = parseFloat(line_width);
		else							line_width = 3;
		if( line_width < 3 )			line_width = 3;
		//	[左側の半楕円に相当]
		if( isFloat(left_long_axis ) )	left_long_axis = parseFloat(left_long_axis);
		else							left_long_axis = 0;
		if( left_long_axis < 0 )		left_long_axis = 0;
		if( isFloat(left_short_axis ) )	left_short_axis = parseFloat(left_short_axis);
		else							left_short_axis = left_long_axis;
		if( left_short_axis <= 0 )		left_short_axis = left_long_axis;
		if( isFloat(left_repetition) )	left_repetition = 2 * parseInt(left_repetition);
		else							left_repetition = 0;
		if( left_repetition <= 0 ) {
		//省略時は円
			left_repetition = (left_long_axis+left_short_axis)*Math.PI/2;
			left_repetition = ( left_repetition > 24 ) ? left_repetition : 24;
		}

		//	[右側の半楕円に相当]
		if( isFloat(right_long_axis ) )	right_long_axis = parseFloat(right_long_axis);
		else							right_long_axis = 0;
		if( right_long_axis < 0 )		right_long_axis = 0;
		if( isFloat(right_short_axis ) )right_short_axis = parseFloat(right_short_axis);
		else							right_short_axis = right_long_axis;
		if( right_short_axis <= 0 )		right_short_axis = right_long_axis;
		if( isFloat(right_repetition) )	right_repetition = 2 * parseInt(right_repetition);
		else							right_repetition = 0;
		if( right_repetition <= 0 ) {
		//省略時は円
			right_repetition = (right_long_axis+right_short_axis)*Math.PI/2;
			right_repetition = ( right_repetition > 24 ) ? right_repetition : 24;
		}
		anticlockwise = (typeof anticlockwise != "undefined"
			&& anticlockwise == true ) ? true : false;

		var	point1 = [0,0];
		CanvasObject.supplement_input_xy_data(point1, xy1);
		var	point2 = [0,0];
		CanvasObject.supplement_input_xy_data(point2, xy2);

		var	dist = CanvasObject.vector.distance(point1,point2);

		//時計回りの形を作成
		var	points = new Array();
		points.push([left_long_axis     ,         0,0]);
		points.push([left_long_axis+dist,         0,0]);
		if( right_long_axis )	{
			points = points.concat(
			CanvasObject.creat_shape.regular_polygon_base(
			  [left_long_axis+dist,line_width/2]
			,    1,    0, right_repetition, [right_long_axis,right_short_axis], 0
			, null, null,       null,      0, null
			,   0,180).slice(1));
		}
		points.push([left_long_axis+dist,line_width,0]);
		points.push([left_long_axis     ,line_width,0]);
		if( left_long_axis )	{
			points = points.concat(
			CanvasObject.creat_shape.regular_polygon_base(
			  [left_long_axis     ,line_width/2]
			,    1,    0, left_repetition, [left_long_axis,left_short_axis], 0
			, null, null,       null,      0, null
			, 180,360).slice(1));
		}

		if(anticlockwise) {
		//反時計回りの描画座標にする
			loop = parseInt(points.length/2);
			var	x,y;
			for(var	idx=0;idx<loop;idx++) {
				x = points[idx][0];
				y = points[idx][1];
				points[idx][0] = points[points.length-1-idx][0];
				points[idx][1] = points[points.length-1-idx][1];
				points[points.length-1-idx][0] = x;
				points[points.length-1-idx][1] = y;
			}
		}
		//傾きを求める
		var	rotate = CanvasObject.vector.angle(point1,point2);

		//normalization data
		var	centroid = CanvasObject.shape.centroid(
			[[left_long_axis     ,         0,0]
			,[left_long_axis+dist,         0,0]
			,[left_long_axis+dist,line_width,0]
			,[left_long_axis     ,line_width,0]]
		);
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, [dist/2,0], centroid );
		CanvasObject.shape.rotation_points(points, rotate);
		// xy1 の位置へ移動させる
		CanvasObject.shape.point_re_normalization(points, point1, [0,0]);
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//	線
	//-------------------------------------------------------------------------
	line : function ( xy1, xy2, line_width, anticlockwise ) {
		return CanvasObject.creat_shape.regular_line_base(xy1, xy2
		, line_width
		, line_width/2, null, null
		, line_width/2, null, null
		, anticlockwise );
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//矢印 (⇒)
	//
	//				+\
	//				|  \
	//	+-----------+    \
	//	|x			x	   >
	//	+-----------+    /
	//	xy1		 xy2|  /
	//				+/
	//
	//-------------------------------------------------------------------------
	arrow : function ( xy1, xy2, line_width, anticlockwise ) {
		return CanvasObject.creat_shape.regular_line_base(xy1, xy2
		, line_width
		, null, null, null
		, line_width, line_width, 2
		, anticlockwise );
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//四角形
    //
	//	+-----+
	//	|  x  | x:xy
	//	+-----+
    //
	//-------------------------------------------------------------------------
	rectangle : function ( xy, width, height, roundness, anticlockwise ) {
		if( isFloat(width ) )			width = parseFloat(width);
		else							width = 3;
		if( isFloat(height ) )			height = parseFloat(height);
		else							height = 3;
		if( isFloat(roundness ) )		roundness = parseFloat(roundness);
		else							roundness = 0;
		anticlockwise = (typeof anticlockwise != "undefined"
			&& anticlockwise == true ) ? true : false;
		var	points = new Array(
				 [    0,     0,roundness]
				,[width,     0,roundness]
				,[width,height,roundness]
				,[    0,height,roundness]
			);
		if(anticlockwise) {
		//反時計回りの描画座標にする
			loop = parseInt(points.length/2);
			var	x,y;
			for(var	idx=0;idx<loop;idx++) {
				x = points[idx][0];
				y = points[idx][1];
				points[idx][0] = points[points.length-1-idx][0];
				points[idx][1] = points[points.length-1-idx][1];
				points[points.length-1-idx][0] = x;
				points[points.length-1-idx][1] = y;
			}
		}
		//normalization data
		var	centroid = CanvasObject.shape.centroid(points);
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, xy, centroid);
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//吹き出し
    //
	//	+---------+
	//	|         |
	//	|    x    | x:xy
	//	|         |
	//	+---   ---+
	//	    ＼/
    //
	//-------------------------------------------------------------------------
	balloon : function ( xy, blowoffPoint, width, height
		, roundness, anticlockwise ) {
		//アンカーポイント取り込み
		var	center = [0,0];
		CanvasObject.supplement_input_xy_data(center, xy);
		//吹き出し点:取り込み
		var	blowoff = [center[0]-width*0.4,center[1]+height*0.6];
		CanvasObject.supplement_input_xy_data(blowoff, blowoffPoint);

		//四角:吹き出しの四角を作成
		var	points = CanvasObject.creat_shape.rectangle( center, width, height
			, roundness, anticlockwise );
		//吹出し口が四角の内部にある場合は、吹き出しは無い
		var	cn = CanvasObject.creat_shape.crossing_number(blowoff, points);
		if( cn!=0 && cn%2 ) {
			return points;
		}
		//四角:原点に移動
		CanvasObject.shape.point_re_normalization(points, [0,0], center);
		//吹き出し点:原点に移動
		CanvasObject.shape.point_re_normalization([blowoff], [0,0], center);

		//吹き出しに近い辺(頂点1⇔頂点2)を求める.外積で正の値でMINの値
		//posに頂点1を保持
		var	cross, pos, dist, dist_pre;
		cross = pos = dist = 0;
		dist_pre = Number.MAX_VALUE;
		for(var	vtx=0;vtx<points.length+1;vtx++) {
			cross = CanvasObject.vector.cross(blowoff
				, points[(vtx+points.length)%points.length]);
			dist = CanvasObject.vector.distance(blowoff
				, points[(vtx+points.length)%points.length]);
			if( ( ( !anticlockwise && cross >= 0 ) ||
				( anticlockwise && cross <  0 ) ) && dist < dist_pre ) {
				dist_pre = dist;					//外積が正で、距離が近い
				pos = (vtx+points.length)%points.length;	//直前頂点を保持
			}
		}
		//	吹き出しの辺(A,B)の中点M算出
		//	吹き出し線は[F1 -> FA1],[F1 -> FA2]
		//	または [F2 -> FB1],[F2 -> FB2]
		//	とする。判断は距離 [F1 -> FA1]
		//	 [F2 -> FB2] が短い方とする。
		//
		//	+-------------------------------+
		//	|                               |
		//	|                               |
		//	|                               |
		//	|                               |
		//	|                               |
		//	|                               |
		//	+---+---+---+---+---+---+---+---+
		//	A  FA1  M1 FA2  M  FB1  M2 FB2  B
		//
		//	     '. .~           '. .~
		//	       +               +
		//	       F1              F2
		//
		var	AA=points[(pos-1+points.length)%points.length];
		var	BB=points[pos];
		var	MM=CanvasObject.math.middlePoint(AA,BB);
		var	dist_A = CanvasObject.vector.distance(blowoff, AA);
		var	dist_B = CanvasObject.vector.distance(blowoff, BB);
		if( dist_A < dist_B )	BB=MM;
		else					AA=MM;
		var	MM=CanvasObject.math.middlePoint(AA,BB);
		var	dist = CanvasObject.vector.distance(AA,BB);
		//線分A,BのAからの距離の割合を指定した点M
		var	percentPoint = function(A,B,per) {
			var	mx = A[0]+(B[0]-A[0])*per;
			if( B[0] != A[0] )	var	my = (CanvasObject.math.linear(A,B))(mx);
			else				var	my = A[1]+(B[1]-A[1])*per;
			return [mx,my];
		}
		var	FA=percentPoint(MM,AA,1/3);
		var	FB=percentPoint(MM,BB,1/3);
		AA=FA;
		BB=FB;
		var	new_points = [];
		for(var	vtx=0;vtx<points.length;vtx++) {
			if(vtx==pos) {
				new_points.push(AA);			//吹き出し 脇A
				new_points.push(blowoff);		//吹き出し追加点
				new_points.push(BB);			//吹き出し 脇B
			}
			if(vtx<points.length) new_points.push(points[vtx]);
		}
		//AnchorPointに移動
		CanvasObject.shape.point_re_normalization(new_points, center, [0,0]);
		return new_points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//flower : コスモス
	//
	//	 _,-._
	//	/ \_/ \
	//	>-(_)-<
	//	\_/ \_/
	//	  `-'
	//-------------------------------------------------------------------------
	cosmos : function ( xy, radius ) {
		var	points = [];
		var	dt = 2*Math.PI/360;
		for(var	zukei=1; zukei<=2; zukei++) {
			if (zukei==1) var	iro = "fuchsia";
			else		  var	iro = "yellow";

			radius*=0.8;
			points.push([0,0]);
			for (var	t=dt; t<=2*Math.PI; t=t+dt) {
				var	rr = 0.5*Math.cos(10*t) + 1;
				if (zukei == 1)	var	r = 2*rr*Math.sin(5*t)*Math.sin(5*t) + 0.1;
				else			var	r = (1/7)*rr;
				points.push([radius*r*Math.cos(t),radius*r*Math.sin(t)]);
			}
		}
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, xy, [0,0]);
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//flower : 正葉線 (バラ曲線)
	//
	//-------------------------------------------------------------------------
	roseCurve : function ( xy, radius, a, tmax ) {
		var	points = [];
		var	dt = 2*Math.PI/360;
		points.push([0,0]);
		for(var	t=dt; t<=tmax*Math.PI; t=t+dt) {
			var	r = Math.sin(a*t);
			points.push([radius*r*Math.cos(t),radius*r*Math.sin(t)]);
		}
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, xy, [0,0]);
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//sunflower : ひまわり
	//
	//	   .-( : )-.
	//	  (   \'/   )
	//	 ( `'.;;;.'` )
	//	( :-=;;;;;=-: )
	//	 (  .';;;'.  )
	//	  (`  /.\  `)
	//	   '-(_:_)-'
    //
	//-------------------------------------------------------------------------
	sunflower : function ( xy, radius ) {
		var	points = [];
		//Petals
		(function () {
			var	x0 = 200;
			var	y0 = 200;
			var	d = 235;
			var	x1 = 200 - x0;
			var	y1 = 200 - d;
			var	c1x = 250 - x0;
			var	c1y = 80 - d;
			var	c2x = 150 - x0;
			var	c2y = 20 - d;
			var	x2 = 200 - x0;
			var	y2 = 200 - d;
			for(var	idx=0;idx<=23;idx++) {
				var	angle = Math.PI / 180 * 105 * idx;
				var	xR1 = Math.cos(angle) * x1 + Math.sin(angle) * y1 + x0;
				var	yR1 = -Math.sin(angle) * x1 + Math.cos(angle) * y2 + y0;
//				var	xR2 = Math.cos(angle) * x2 + Math.sin(angle) * y2 + x0;
//				var	yR2 = -Math.sin(angle) * x2 + Math.cos(angle) * y2 + y0;
//				var	c1xR = Math.cos(angle) * c1x + Math.sin(angle) * c1y + x0;
//				var	c1yR = -Math.sin(angle) * c1x + Math.cos(angle) * c1y + y0;
//				var	c2xR = Math.cos(angle) * c2x + Math.sin(angle) * c2y + x0;
//				var	c2yR = -Math.sin(angle) * c2x + Math.cos(angle) * c2y + y0;
				points.push([xR1, yR1, 5]);
//				context.bezierCurveTo(c1xR, c1yR, c2xR, c2yR, xR2, yR2);
//				context.strokeStyle = 'rgb(250, 181, 42)';
//				context.fillStyle = 'rgb(255, 247, 0)';
			}
		})();
		//Florets
		(function () {
			return;	//この関数は実行の効果なし
			for(var	idx=1;idx<=500;idx++) {
				var	r = 2.5 * Math.sqrt(idx);
				var	angle = Math.PI / 180 * 137.5 * idx;
				var	x = r * Math.cos(angle) + 200;
				var	y = r * Math.sin(angle) + 200;
				points.concat(CanvasObject.creat_shape.arc(x, y, 3, 0, 2 * Math.PI, true));
			}
		})();
		//normalization data
		var	centroid = CanvasObject.shape.centroid(points);
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, [0,0], centroid );
		radius = (typeof radius != "undefined" && radius ) ? radius*2 : 70;
		if( radius != 70 ) {
			CanvasObject.shape.scale_points(points, [radius/70,radius/70]);
		}
		CanvasObject.shape.point_re_normalization(points, xy, [0,0] );
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//fractale : koch
	//
	//-------------------------------------------------------------------------
	koch : function ( xy, radius, n, p1, p2 ) {
		if( n >= 16 ) n = 16;	//処理が重すぎるため
		var	points = [];
		var	koch = function (p1, p2, n) {
			var	p3 = {}, p4 = {}, p5 = {};
			p3.x = (2*p1.x +   p2.x) / 3;
			p3.y = (2*p1.y +   p2.y) / 3;
			p4.x = (  p1.x + 2*p2.x) / 3;
			p4.y = (  p1.y + 2*p2.y) / 3;

			var	x12 = p2.x - p1.x;
			var	y12 = p2.y - p1.y;
			var	dis = Math.sqrt(x12*x12 + y12*y12) / Math.sqrt(3);

			if (x12 >= 0) {
				var	t = -Math.atan(y12/x12) + Math.PI/6;
				p5.x = p1.x + dis * Math.cos(t);
				p5.y = p1.y - dis * Math.sin(t);
			} else {
				var	t = -Math.atan(y12/x12) - Math.PI/6;
				p5.x = p2.x + dis * Math.cos(t);
				p5.y = p2.y - dis * Math.sin(t);
			}

			if (n == 0) {
				points.push([p1.x*radius, p1.y*radius]);
				points.push([p3.x*radius, p3.y*radius]);
				points.push([p5.x*radius, p5.y*radius]);
				points.push([p4.x*radius, p4.y*radius]);
				points.push([p2.x*radius, p2.y*radius]);
			} else {
				n--;
				koch(p1, p3, n);
				koch(p3, p5, n);
				koch(p5, p4, n);
				koch(p4, p2, n);
			}
		}
		if( !p1 ) p1 = {x: 0, y: 0};
		if( !p2 ) p2 = {x: 1, y: 0};
		koch(p1, p2, n);
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, xy, [0,0]);
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//fractale : koch 雪の結晶
	//
	//-------------------------------------------------------------------------
	kochSnowCrystal : function ( xy, radius, num, p1, p2, p3 ) {
		if( num >= 8 ) num = 8;	//処理が重すぎるため
		var	points = [];
		if( !p1 ) p1 = {x: 0, y: 0};
		if( !p2 ) p2 = {x: 1, y: 0};
		if( !p3 ) p3 = {x: 0.5, y: Math.sqrt(3)/2};
		radius*=1.7;
		for(var	n=0; n<num; n++) {
			points = points.concat(this.koch([0,0], radius, n, p1, p2));
			points = points.concat(this.koch([0,0], radius, n, p2, p3));
			points = points.concat(this.koch([0,0], radius, n, p3, p1));
		}
		//normalization data
		var	centroid = CanvasObject.shape.centroid(points);
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, xy, centroid);
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//heart : ハート型 ： （ｘ2＋ｙ2－１）3＝ｘ2ｙ3
	//
	//	 .-. .-.
	//	(   `   )
	//	 `.   .'
	//	   `.'
	//-------------------------------------------------------------------------
	heart : function ( xy, radius ) {
		var	points = [];
		/*
		x=r(t) cos(t)
		y=r(t) sin(t)
		とおくと
		(r^2-1)^3=r^5 cos^2(t)sin^3(t)

		s=cos^2(t)sin^3(t)
		sをパラメータとして
		(r^2-1)^3=sr^5
		を満たすr>0をニュートンーラプソン法
		などを使って求める関数を作成します。
		f(r)=sr^5-(r^2-1)^3
		f'(r)=5sr^4-6(r^2-1)^2r
		f(r)=0の解をニュートン法で求める。
		*/
		var	f = function(r,s){return s*r*r*r*r*r-(r*r-1.0)*(r*r-1.0)*(r*r-1.0);}
		var	dfdr = function(r,s){return 5.0*s*r*r*r*r-6.0*(r*r-1.0)*(r*r-1.0)*r;}
		var	nwtn_rpsn = function(s,x){return x-f(x,s)/dfdr(x,s);}
		var	r = function(s){
			var	x=0,newx=200.0;
			for(var	idx=0;idx<1000 && Math.abs(newx-x)>=1.0E-6;idx++) {
				x=newx;
				newx=nwtn_rpsn(s,x);
			}
			return newx;
		}
		radius*=0.7;
		for(var	ang=0;ang<360;ang++) {
			var	t = ang*Math.PI/180;
			var	s = Math.pow(Math.cos(t),2)*Math.pow(Math.sin(t),3);
			points.push([radius*r(s)*Math.cos(t), -radius*r(s)*Math.sin(t)]);
		}
		//normalization data
		var	centroid = CanvasObject.shape.centroid(points);
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, xy, centroid);
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//tears : 涙の形 ： ｙ（ｘ2＋ｙ2）＋ｘ2＋（ｘ2＋ｙ2）2＝０
	//放物線  ｙ＋ｘ2＋１＝０  において、円の反転式
	//			Ｘ＝ｘ/（ｘ2＋ｙ2）、Ｙ＝ｙ/（ｘ2＋ｙ2）
	//    により、  ｙ（ｘ2＋ｙ2）＋ｘ2＋（ｘ2＋ｙ2）2＝０
	//	  ,
	//	 / \
	//	(   )
	//	 "-"
	//-------------------------------------------------------------------------
	tears : function ( xy, radius ) {
		var	points = [];
		/*
		x=r(t) cos(t)
		y=r(t) sin(t)
		とおくと
		r^3*sin(t)+r^2*cos^2(t)+r^4=0
		整理すると
		-r^2{(sin(t)-r/2)^2-(5/4)r^2-1}=0

		s=sin(t)
		sをパラメータとして
		-r^2{(s-r/2)^2-(5/4)r^2-1}=0
		を満たすr>0をニュートンーラプソン法
		などを使って求める関数を作成します。
		f(r)=-r^2{(s-r/2)^2-(5/4)r^2-1}
		f'(r)=-2*r*(s-r/2)^2+r^2*(s-r/2)+5*r^3+2*r
		f(r)=0の解をニュートン法で求める。
		*/
		var	f = function(r,s){return -r*r*((s-r/2)*(s-r/2)-(5/4)*r*r-1);}
		var	dfdr = function(r,s){return -2*r*(s-r/2)*(s-r/2)+r*r*(s-r/2)+5*r*r*r+2*r;}
		var	nwtn_rpsn = function(s,x){return x-f(x,s)/dfdr(x,s);}
		var	r = function(s){
			var	x=0,newx=200.0;
			for(var	idx=0;idx<1000 && Math.abs(newx-x)>=1.0E-6;idx++) {
				x=newx;
				newx=nwtn_rpsn(s,x);
			}
			return newx;
		}
		for(var	ang=0;ang<360;ang++) {
			var	t = ang*Math.PI/180;
			var	s = Math.sin(t);
			points.push([radius*r(s)*Math.cos(t), -radius*r(s)*Math.sin(t)]);
		}
		//normalization data
		var	centroid = CanvasObject.shape.centroid(points);
		//calculate a coordinate around a centroid
		CanvasObject.shape.point_re_normalization(points, xy, centroid);
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//月
	//	moonPhase:0～30 CanvasObject.creat_shapemoonPhaseCalc()
	//	   _..._
	//	 .'   `::.
	//	:       :::
	//	:       :::
	//	`.     .::'
	//	  `-..:''
	//
	//	半円と喰側を楕円で表す
	//-------------------------------------------------------------------------
	moon : function ( xy, radius, moonPhase, anticlockwise ) {
		var	center = [0,0];
		CanvasObject.supplement_input_xy_data(center, xy);
		if( isFloat(radius) )	radius = parseFloat(radius);
		else					radius = 1.0;
		if( isFloat(moonPhase) )moonPhase = parseInt(moonPhase)-1;
		else					moonPhase = -1;

		anticlockwise = (typeof anticlockwise != "undefined" &&
			anticlockwise == true ) ? true : false;
		//	点が多すぎるため、1/4 する。
		//	しかし、最低でも24分割する。24に根拠はない
		var	vertices =  ( 2*radius*Math.PI/4 > 24 )
						? 2*radius*Math.PI/4 : 24;
		var	ovalWidthRate=(moonPhase<15)?-200+  moonPhase    *28.5
										: 200-((moonPhase-15)*28.5);
			ovalWidthRate /= 200;
		var	points = new Array();
		if( moonPhase<15 ) {
			//上限の月 (右半円)
			var	start_angle = Math.PI;
		}else{
			//下限の月 (左半円)
			var	start_angle = 0;
		}
		var	end_angle = start_angle + Math.PI;
		for(var	idx=0;idx<vertices;idx++) {
			var	rad = (idx/vertices)*2*Math.PI;
			var	rad2 = rad - Math.PI/2.0;		// y軸上がstart
				rad2*= (anticlockwise) ? -1 : 1;
			var	x = Math.cos(rad2);
			var	y = Math.sin(rad2);
				x *= radius;
				y *= radius;
			if( start_angle <= rad && rad <= end_angle ) {
				//喰の部分
				x *= ovalWidthRate;
			}
			x+=center[0];
			y+=center[1];
			points.push([x,y]);
		}
		return points;
	},
	//-------------------------------------------------------------------------
	//□ CanvasObject.shape.paths()のpointsデータ
	//日本地図
	//-------------------------------------------------------------------------
	japan_map : function ( code ) {
		/* data */
		var	definition_of_allJapan = [
			{
				"code"       : 0,
				"name"       : "日本",
				"english"    : "Japan",
				"color"      : "#a0a0a0",
				"prefectures": [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47]
			}
		];

		var	definition_of_prefectures = [

			{
				"code" : 1,
				"name" : "北海道",
				"path" : [
					{
						"coords" : [483,92,483,93,483,95,483,97,482,99,481,100,482,101,483,103,484,103,484,104,485,105,487,106,488,107,489,109,489,110,489,111,488,114,488,114,487,114,486,116,486,119,486,121,486,122,487,124,488,124,490,124,491,124,493,122,494,122,495,119,495,117,496,117,497,116,498,116,499,114,499,113,501,114,500,114,500,115,500,115,501,115,502,115,504,115,505,116,506,116,507,116,508,114,509,114,510,114,510,113,509,113,509,112,507,111,505,110,504,109,504,108,502,107,502,106,501,106,501,105,499,105,498,105,495,103,493,102,492,101,492,100,493,96,494,95,497,93,499,93,500,93,501,94,502,95,502,95,503,96,504,97,505,99,505,99,505,99,505,99,505,100,505,100,506,100,506,100,507,99,508,97,509,96,511,96,511,95,516,92,522,92,525,93,527,95,531,97,534,99,535,100,536,100,539,102,540,102,542,103,544,104,546,104,547,105,549,107,551,108,551,108,552,106,553,105,553,102,553,101,552,98,554,95,556,91,557,89,565,81,566,80,567,80,570,78,571,78,572,79,573,79,575,79,578,79,579,79,580,79,579,79,579,78,581,76,581,76,582,76,582,76,581,76,581,76,581,77,581,77,581,78,583,78,583,78,584,78,584,77,585,77,585,76,586,76,586,75,587,75,586,75,586,74,587,73,587,73,588,73,589,72,590,72,593,71,593,72,593,72,594,71,594,70,594,70,595,69,595,68,596,68,597,67,597,67,598,66,599,66,598,65,589,67,588,65,587,61,586,60,585,59,585,59,584,58,584,57,584,55,584,54,584,53,584,52,586,50,586,48,587,46,588,44,588,43,588,42,587,41,587,41,586,42,586,43,585,43,585,44,584,46,581,48,581,49,580,50,579,51,578,52,576,53,570,53,568,52,568,51,567,50,567,49,566,49,566,50,565,51,565,51,565,50,564,49,561,48,561,48,561,48,561,49,561,50,560,49,558,49,557,49,557,49,556,47,557,47,557,47,550,43,549,43,548,42,546,41,544,39,543,39,541,37,540,35,539,35,537,32,536,31,535,30,535,30,534,29,534,28,533,27,532,25,529,22,526,18,524,16,523,16,522,15,521,14,520,15,520,16,518,17,518,17,517,16,516,16,516,17,516,19,516,20,515,21,516,25,519,34,519,39,519,41,519,43,518,44,518,44,518,45,517,46,517,46,517,50,518,52,518,54,517,55,517,55,517,56,516,58,515,58,514,59,512,60,512,61,511,62,512,63,512,64,512,64,512,65,512,66,512,67,513,69,514,71,512,75,510,77,508,77,507,77,507,76,506,75,506,75,504,75,503,76,502,76,501,76,499,74,499,74,498,73,497,73,495,71,495,72,495,72,494,72,493,73,493,74,492,75,493,77,494,77,495,79,495,79,496,81,495,82,493,84,492,85,492,87,491,87,490,86,489,87,489,88,488,89,487,89,486,90,484,90,483,91,483,91,483,92,483,92]
					},{
						"name" : "礼文島",
						"coords" : [506,19,505,20,505,20,505,20,505,19,504,18,504,16,505,15,506,19,506,19]
					},{
						"name" : "利尻島",
						"coords" : [508,21,509,21,510,22,511,23,510,25,508,24,507,23,508,21,508,21]
					},{
						"name" : "奥尻島",
						"coords" : [477,102,477,103,476,104,476,106,475,107,474,105,474,103,475,103,475,103,476,102,477,102,477,102]
					},

					{
						"name" : "北方領土",
						"subpath" : [
							{
								"name" : "択捉島",
								"coords" :  [645,2,647,1,649,1,650,2,649,3,649,3,649,4,649,6,647,7,644,8,643,9,643,9,643,9,641,11,639,12,638,13,638,13,636,16,635,18,632,19,631,19,631,19,630,19,629,18,628,19,629,20,628,22,627,23,625,25,623,28,622,30,621,31,620,31,619,33,618,34,617,35,616,34,616,33,617,32,617,31,616,30,617,29,617,30,618,31,618,30,618,29,619,29,620,29,620,28,621,27,621,26,620,26,619,26,619,25,620,24,621,25,622,24,622,23,622,23,623,22,624,20,625,19,626,18,626,16,628,16,629,15,630,13,631,12,632,10,631,9,632,7,633,7,634,9,635,10,639,9,641,8,642,6,642,6,642,6,644,3,645,2,645,2]
							},{
								"name" : "歯舞島",
								"coords" : [606,61,605,63,604,62,604,61,605,60,606,61,606,61]
							},{
								"name" : "色丹島",
								"coords" : [617,50,618,50,619,51,617,52,616,52,618,53,616,53,615,55,614,55,613,54,613,53,614,52,615,51,616,50,617,50,617,50]
							},{
								"name" : "国後島",
								"coords" : [605,36,608,37,610,35,610,38,609,38,608,38,607,38,607,39,606,40,605,41,603,41,602,42,601,43,601,44,600,45,599,45,599,45,599,46,598,47,599,48,598,48,598,48,597,50,596,51,594,52,594,53,593,55,593,59,593,58,593,57,592,57,591,57,590,56,590,54,591,52,593,50,595,48,596,48,596,46,596,45,597,44,597,43,597,43,599,41,601,37,601,36,602,35,602,35,604,35,605,36,605,36]
							}
						]
					}
				]
			},

			{
				"code" : 2,
				"name" : "青森県",
				"path" : [
					{
						"coords" : [514,125,515,124,516,124,516,125,515,128,515,142,517,147,518,148,519,148,520,149,521,150,521,151,521,151,521,151,519,152,518,153,517,153,516,153,514,154,514,154,513,154,511,155,509,156,507,157,506,157,506,155,506,154,506,152,506,152,505,152,504,150,503,150,503,151,502,151,501,152,500,152,499,152,498,152,495,151,495,150,493,150,493,151,493,151,489,152,488,151,487,151,486,151,486,152,486,152,485,150,485,148,484,147,484,148,483,147,484,146,485,145,485,144,487,142,488,142,489,143,490,142,491,142,492,138,492,136,493,135,493,135,493,136,494,135,494,135,495,135,493,135,493,134,493,134,493,133,491,133,490,132,491,132,492,132,493,130,493,130,493,129,494,129,495,130,496,130,497,130,499,131,499,134,500,139,501,141,503,140,504,138,504,138,503,137,504,135,506,136,506,137,507,138,507,138,509,139,511,138,511,135,512,132,511,129,510,128,510,128,510,128,509,130,506,131,504,131,502,132,502,131,502,129,503,124,504,123,504,122,504,121,505,121,506,122,509,123,510,124,512,126,514,125,514,125]
					}
				]
			},

			{
				"code" : 3,
				"name" : "岩手県",
				"path" : [
					{
						"coords" : [521,151,521,151,519,152,518,153,517,153,516,153,514,154,514,154,513,154,511,155,509,156,507,157,506,157,504,160,504,164,504,166,505,167,503,167,503,167,503,168,504,169,504,169,503,170,503,171,503,171,504,172,503,174,502,175,502,175,502,176,501,177,501,179,500,180,501,181,501,182,501,183,503,185,503,185,503,186,503,186,502,187,502,188,503,189,503,189,503,190,503,192,503,192,503,192,503,192,503,192,504,193,506,193,507,194,509,194,510,194,510,195,510,196,511,197,512,197,512,197,512,198,514,196,515,196,515,196,516,197,517,197,517,196,518,193,518,192,518,191,521,192,521,191,521,191,522,191,522,192,523,192,523,192,524,191,523,190,523,189,526,190,525,189,527,189,526,188,525,188,526,188,527,188,527,188,527,187,526,186,527,186,527,185,527,185,528,184,528,184,527,184,527,183,528,183,527,182,528,182,529,181,528,181,527,181,528,180,528,180,528,179,529,179,529,179,530,177,530,177,529,177,527,177,529,176,530,176,530,175,529,174,529,173,529,172,529,172,528,173,528,170,528,168,528,166,527,165,527,164,527,163,527,162,526,162,526,162,526,161,524,160,525,159,525,159,525,158,524,157,524,157,524,156,523,153,522,151,521,151,521,151,521,151]
					}
				]
			},

			{
				"code" : 4,
				"name" : "宮城県",
				"path" : [
					{
						"coords" : [518,192,518,191,521,192,521,191,522,195,521,193,520,195,521,196,519,196,519,197,519,197,520,199,520,199,520,199,519,199,519,199,517,200,518,201,519,201,519,202,518,203,519,204,519,203,520,204,520,205,519,205,519,205,519,205,519,206,519,206,518,207,519,207,520,207,519,208,519,208,519,208,520,210,519,210,518,210,518,210,518,209,517,209,517,208,517,208,516,208,513,207,512,208,512,210,510,210,510,209,511,209,510,208,509,209,509,209,509,210,509,210,510,210,510,210,509,211,507,213,507,222,506,222,505,222,505,223,505,224,504,225,503,225,504,225,502,225,501,223,499,222,497,222,496,222,496,221,496,220,495,220,494,220,494,220,492,220,492,220,492,220,492,219,492,219,492,218,493,218,495,217,495,216,496,215,496,214,496,212,497,210,497,210,498,210,498,209,499,208,499,206,499,205,498,204,498,201,499,201,499,201,499,200,500,198,499,196,498,195,498,194,500,194,501,193,502,193,503,192,503,192,503,192,503,192,504,193,506,193,507,194,509,194,510,194,510,195,510,196,511,197,512,197,512,197,512,198,514,196,515,196,515,196,516,197,517,197,517,196,518,193,518,192,518,192]
					}
				]
			},

			{
				"code" : 5,
				"name" : "秋田県",
				"path" : [
					{
						"coords" : [506,152,506,154,506,155,506,157,504,160,504,164,504,166,505,167,503,167,503,167,503,168,504,169,504,169,503,170,503,171,503,171,504,172,503,174,502,175,502,175,502,176,501,177,501,179,500,180,501,181,501,182,501,183,503,185,503,185,503,186,503,186,502,187,502,188,503,189,503,189,503,190,503,192,503,192,503,192,503,192,502,193,501,193,500,194,498,194,498,194,497,194,496,193,495,192,495,192,494,191,494,191,494,190,493,190,493,191,491,190,491,190,490,189,489,190,488,189,487,188,487,188,485,188,484,188,484,188,484,187,484,186,484,186,484,185,484,184,485,183,486,181,487,170,486,168,485,166,486,166,487,167,487,165,486,165,486,165,485,164,485,162,486,161,485,163,485,164,485,166,483,167,482,167,481,167,480,166,480,163,481,164,482,165,485,161,486,156,486,153,485,152,485,152,486,152,486,152,486,151,487,151,488,151,489,152,493,151,493,151,493,150,495,150,495,151,498,152,499,152,500,152,501,152,502,151,503,151,503,150,504,150,505,152,506,152,506,152,506,152]
					}
				]
			},

			{
				"code" : 6,
				"name" : "山形県",
				"path" : [
					{
						"coords" : [498,194,497,194,496,193,495,192,495,192,494,191,494,191,494,190,493,190,493,191,491,190,491,190,490,189,489,190,488,189,487,188,487,188,485,188,484,188,484,188,483,190,482,194,481,196,479,199,477,202,476,203,476,204,477,204,479,205,480,205,480,206,480,208,481,209,483,210,483,212,481,213,479,213,479,215,479,217,478,220,478,221,478,223,479,224,480,224,481,224,481,224,482,224,483,224,484,224,485,224,485,225,486,226,487,226,487,226,487,226,488,227,489,226,490,226,491,226,492,225,492,224,492,220,492,220,492,220,492,220,492,219,492,219,492,218,493,218,495,217,495,216,496,215,496,214,496,212,497,210,497,210,498,210,498,209,499,208,499,206,499,205,498,204,498,201,499,201,499,201,499,200,500,198,499,196,498,195,498,194,498,194,498,194]
					}
				]
			},

			{
				"code" : 7,
				"name" : "福島県",
				"path" : [
					{
						"coords" : [504,225,505,224,505,223,505,222,506,222,507,222,508,226,508,228,509,230,509,235,509,241,509,242,508,244,508,247,508,249,507,249,506,249,505,250,504,251,503,251,501,251,500,250,499,249,499,251,498,252,497,253,496,253,494,252,492,249,491,247,491,247,490,246,490,246,489,245,484,243,482,245,480,246,477,247,474,248,473,249,472,250,469,249,469,247,469,245,469,243,468,242,467,240,468,239,469,238,469,237,469,236,469,235,471,235,472,234,473,233,474,233,476,234,476,232,476,230,476,229,477,229,478,228,478,227,479,226,480,225,480,224,480,224,481,224,481,224,482,224,483,224,484,224,485,224,485,225,486,226,487,226,487,226,487,226,488,227,489,226,490,226,491,226,492,225,492,224,492,220,492,220,494,220,494,220,495,220,496,220,496,221,496,222,497,222,499,222,501,223,502,225,504,225,503,225,504,225,504,225]
					}
				]
			},

			{
				"code" : 8,
				"name" : "茨城県",
				"path" : [
					{
						"coords" : [503,255,502,257,501,261,500,262,500,264,500,265,500,266,499,268,499,269,500,275,501,277,502,277,502,278,503,279,504,281,505,283,505,283,504,283,503,281,501,280,500,279,499,278,498,278,497,279,496,278,495,279,494,279,494,279,493,280,491,280,489,280,489,280,488,280,484,277,482,275,481,273,481,274,480,273,479,270,479,270,482,268,483,267,484,266,485,266,485,265,487,265,487,265,488,264,488,264,489,264,490,265,490,264,491,262,491,261,491,261,491,258,491,257,492,256,492,255,492,254,492,253,492,252,492,249,492,249,494,252,496,253,497,253,498,252,499,251,499,249,500,250,501,251,503,251,504,251,504,253,503,255,503,255]
					}
				]
			},

			{
				"code" : 9,
				"name" : "栃木県",
				"path" : [
					{
						"coords" : [489,245,490,246,490,246,491,247,491,247,492,249,492,249,492,252,492,253,492,254,492,255,492,256,491,257,491,258,491,261,491,261,491,262,490,264,490,265,489,264,488,264,488,264,487,265,487,265,485,265,485,266,484,266,483,267,482,268,479,270,479,270,478,269,477,268,475,268,473,267,472,266,472,263,472,262,473,261,474,260,473,259,471,258,471,256,471,255,471,254,472,253,472,252,472,252,472,250,472,250,473,249,474,248,477,247,480,246,482,245,484,243,489,245,489,245]
					}
				]
			},

			{
				"code" : 10,
				"name" : "群馬県",
				"path" : [
					{
						"coords" : [467,248,468,249,469,249,472,250,472,250,472,250,472,252,472,252,472,253,471,254,471,255,471,256,471,258,473,259,474,260,473,261,472,262,472,263,472,266,473,267,475,268,477,268,478,269,479,270,477,270,475,270,474,270,471,269,471,269,470,269,467,268,465,270,464,271,464,272,464,272,463,272,462,273,462,273,461,273,459,274,457,275,456,276,456,276,455,276,454,273,455,273,454,272,453,270,454,271,454,270,454,269,454,268,454,267,455,267,454,264,453,264,451,264,449,263,450,260,450,259,451,258,451,257,452,257,452,256,452,256,456,255,456,255,457,254,457,254,458,255,459,253,460,253,460,252,462,252,462,250,463,251,463,248,465,247,465,246,466,246,467,248,467,248]
					}
				]
			},

			{
				"code" : 11,
				"name" : "埼玉県",
				"path" : [
					{
						"coords" : [471,269,471,269,470,269,467,268,465,270,464,271,464,272,464,272,463,272,462,273,462,273,461,273,459,274,457,275,456,276,456,276,456,277,457,278,457,278,458,279,458,279,459,280,460,280,461,280,461,280,461,280,462,280,462,280,462,279,462,279,463,279,463,279,463,279,465,280,467,280,469,281,469,281,470,281,471,282,473,282,475,282,475,282,476,283,478,282,478,282,479,282,480,282,481,281,483,282,483,282,483,282,483,280,483,280,483,278,482,277,481,275,481,275,481,275,481,274,481,274,480,273,479,270,477,270,475,270,474,270,471,269,471,269]
					}
				]
			},

			{
				"code" : 12,
				"name" : "千葉県",
				"path" : [
					{
						"coords" : [498,278,497,279,496,278,495,279,494,279,494,279,493,280,491,280,489,280,489,280,488,280,484,277,482,275,481,273,481,274,481,274,481,275,481,275,481,275,482,277,483,278,483,280,483,282,483,282,483,282,483,283,484,284,483,286,483,286,484,286,485,285,486,286,486,286,487,286,488,288,488,288,488,288,487,289,486,290,486,291,485,291,485,292,484,293,484,294,483,294,482,294,482,295,481,295,480,295,482,296,482,297,483,298,482,299,482,300,482,302,481,303,482,304,482,304,481,305,480,305,481,306,482,307,482,307,483,307,485,306,486,304,487,303,488,303,488,302,489,301,490,301,492,301,493,300,493,301,494,300,495,299,496,298,495,297,495,295,496,291,499,287,502,285,503,285,504,284,505,284,506,285,506,285,506,284,506,283,505,283,505,283,504,283,503,281,501,280,500,279,499,278,498,278,498,278]
					}
				]
			},

			{
				"code" : 13,
				"name" : "東京都",
				"path" : [
					{
						"coords" : [481,281,483,282,483,283,484,284,483,286,483,286,483,286,483,286,483,286,482,286,481,286,481,287,481,289,480,289,479,289,479,289,479,289,478,288,476,287,475,286,475,287,474,287,473,287,474,287,474,288,474,288,474,288,474,289,474,290,473,290,470,287,466,285,466,285,466,285,466,285,466,285,465,285,462,282,461,280,461,280,462,280,462,280,462,279,462,279,463,279,463,279,463,279,465,280,467,280,469,281,469,281,470,281,471,282,473,282,475,282,475,282,476,283,478,282,478,282,479,282,480,282,481,281,481,281]
					},

					{
						"name" : " 伊豆諸島",
						"subpath" : [
							{
								"name" : "三宅島",
								"coords" : [476,330,476,331,475,332,474,333,473,332,473,331,474,330,475,330,476,330,476,330]
							},{
								"name" : "御蔵島",
								"coords" : [476,338,476,337,476,337,477,337,476,338,476,338]
							},{
								"name" : "八丈島",
								"coords" : [481,358,482,359,482,360,482,361,482,362,482,361,481,361,480,360,480,359,481,358,481,358]
							},{
								"name" : "神津島",
								"coords" : [465,326,466,326,466,327,466,328,465,328,465,326,465,326]
							},{
								"name" : "新島",
								"coords" : [469,321,469,322,469,323,469,324,468,323,468,322,468,322,469,321,469,321]
							},{
								"name" : "大島",
								"coords" : [472,311,473,312,473,313,471,313,470,311,472,311,472,311]
							}
						]
					}
				]
			},

			{
				"code" : 14,
				"name" : "神奈川県",
				"path" : [
					{
						"coords" : [476,287,478,288,479,289,479,289,480,289,481,289,481,289,481,290,480,290,479,291,478,291,478,291,478,291,478,291,479,293,478,293,478,293,478,294,478,295,478,295,478,296,478,296,479,297,480,297,480,298,479,299,478,300,478,300,478,301,477,301,477,300,477,299,477,299,477,298,476,297,474,296,474,296,473,295,471,296,467,297,466,299,466,300,463,300,463,298,462,297,462,296,463,294,462,293,461,293,460,293,462,291,463,290,464,290,464,289,465,287,466,285,466,285,470,287,473,290,474,290,474,289,474,288,474,288,474,288,474,287,473,287,474,287,475,287,475,286,476,287,476,287]
					}
				]
			},

			{
				"code" : 15,
				"name" : "新潟県",
				"path" : [
					{
						"coords" : [480,205,480,206,480,208,481,209,483,210,483,212,481,213,479,213,479,215,479,217,478,220,478,221,478,223,479,224,480,224,480,225,479,226,478,227,478,228,477,229,476,229,476,230,476,232,476,234,474,233,473,233,472,234,471,235,469,235,469,236,469,237,469,238,468,239,467,240,468,242,469,243,469,245,469,247,469,249,468,249,467,248,466,246,465,246,465,247,463,248,463,251,462,250,462,252,460,252,460,253,459,253,458,255,457,254,457,254,456,255,456,255,456,255,456,253,455,251,454,249,453,246,451,247,449,248,448,249,448,249,447,249,447,251,447,252,444,251,442,252,442,252,441,251,441,250,440,249,439,249,437,250,437,250,437,251,436,252,436,253,435,253,435,253,435,252,434,250,434,249,434,248,433,248,433,247,433,247,435,246,438,245,440,245,441,244,442,243,443,242,445,242,446,242,447,242,449,239,452,238,454,235,455,234,456,232,457,231,458,229,459,227,461,223,465,221,468,220,471,218,473,214,474,210,474,207,475,205,476,205,476,204,477,204,479,205,480,205,480,205]
					},{
						"name" : "佐渡島",
						"coords" : [452,211,452,210,453,210,453,211,453,213,452,216,453,217,454,217,454,217,454,219,450,223,449,224,448,224,447,224,446,224,447,223,448,223,448,222,448,221,449,220,449,219,449,219,448,219,448,220,447,220,447,218,447,217,448,216,448,214,449,213,451,212,452,211,452,211]
					}
				]
			},

			{
				"code" : 16,
				"name" : "富山県",
				"path" : [
					{
						"coords" : [413,266,413,266,414,264,415,264,416,264,416,265,416,266,416,266,417,266,418,265,419,263,421,262,421,262,422,262,424,261,424,262,425,262,426,262,427,263,428,263,430,264,430,264,431,264,431,264,431,263,431,263,431,263,432,262,432,261,432,260,433,260,433,260,433,259,434,258,435,256,435,255,435,253,435,253,436,253,435,253,435,253,435,252,434,250,434,249,434,248,434,248,433,248,433,247,431,247,428,248,427,249,427,250,427,251,426,252,425,252,423,253,421,252,420,252,418,250,418,249,419,248,419,247,418,247,415,249,415,250,414,251,414,252,414,253,414,253,413,253,413,253,413,254,413,255,413,256,413,258,413,259,413,260,412,261,412,262,413,263,412,264,412,266,413,266,413,266,413,266]
					}
				]
			},

			{
				"code" : 17,
				"name" : "石川県",
				"path" : [
					{
						"coords" : [424,236,425,236,425,236,423,238,422,238,420,239,419,240,418,240,417,240,417,240,416,241,416,242,415,243,415,244,416,245,416,243,417,244,418,244,418,243,419,243,419,244,419,245,419,247,419,247,419,247,418,247,415,249,415,250,414,251,414,252,414,253,413,253,413,253,413,254,413,255,413,256,413,258,413,259,413,260,412,261,412,262,413,263,412,264,412,266,413,266,413,266,413,266,413,266,413,266,413,267,413,267,412,270,411,271,411,271,410,272,409,271,408,270,406,270,405,269,405,269,404,270,403,269,402,268,401,266,400,265,400,265,401,264,403,263,405,260,407,258,409,255,410,254,411,252,412,248,412,247,413,246,412,244,412,242,411,241,412,238,412,237,413,236,414,235,415,235,415,234,416,234,417,234,417,234,421,233,421,232,423,232,425,231,427,232,427,234,426,234,425,234,424,236,424,236]
					},{
						"name" : "能登島",
						"coords" : [419,241,419,241,419,242,417,243,417,242,416,241,417,242,417,242,417,242,417,241,418,242,419,241,419,241]
					}
				]
			},

			{
				"code" : 18,
				"name" : "福井県",
				"path" : [
					{
						"coords" : [401,266,402,268,403,269,404,270,405,269,405,269,406,270,408,270,409,271,410,272,411,271,410,273,410,276,412,276,412,278,411,279,409,280,408,280,408,279,403,280,401,280,400,281,400,282,400,282,399,283,398,282,397,282,397,283,396,285,395,286,394,286,393,287,391,287,390,289,389,290,388,290,386,291,384,290,381,289,381,288,380,288,380,287,380,286,380,285,381,284,381,285,381,285,381,285,381,285,381,286,383,286,385,285,385,286,384,287,385,287,387,287,386,286,386,286,386,284,387,284,389,286,388,285,389,284,389,285,389,284,389,283,389,283,388,283,389,282,389,283,390,284,390,283,391,284,392,283,392,282,392,281,392,281,393,280,394,280,394,281,394,282,394,282,395,282,395,280,394,277,393,276,393,275,393,274,393,274,393,273,395,270,397,268,397,266,399,265,400,265,400,265,401,266,401,266]
					}
				]
			},

			{
				"code" : 19,
				"name" : "山梨県",
				"path" : [
					{
						"coords" : [460,280,459,280,458,279,458,279,457,278,457,278,457,278,456,279,455,279,454,279,453,278,451,278,450,278,450,277,449,277,447,277,446,279,445,279,444,281,444,282,444,282,443,283,443,284,444,285,444,285,444,285,444,285,445,287,445,288,445,291,445,294,445,295,446,295,447,295,448,296,448,298,449,299,450,299,451,298,451,296,452,292,453,293,454,293,455,293,455,294,455,294,457,294,461,293,461,293,460,293,462,291,463,290,464,290,464,289,465,287,466,285,466,285,465,285,462,282,461,280,460,280,460,280]
					}
				]
			},

			{
				"code" : 20,
				"name" : "長野県",
				"path" : [
					{
						"coords" : [451,247,453,246,454,249,455,251,456,253,456,255,452,256,452,256,452,257,451,257,451,258,450,259,450,260,449,263,451,264,453,264,454,264,455,267,454,267,454,268,454,269,454,270,454,271,453,270,454,272,455,273,454,273,455,276,457,278,455,279,454,279,453,278,451,278,450,278,450,277,449,277,447,277,446,279,445,279,444,281,444,282,444,282,443,283,443,284,444,285,444,285,444,285,444,286,444,287,443,287,443,287,443,289,443,290,442,291,442,291,442,291,442,292,441,294,440,294,439,295,437,296,435,297,434,298,433,297,432,297,431,297,429,297,428,296,428,295,429,295,429,295,429,295,429,294,429,293,429,292,430,292,430,291,430,290,430,288,429,288,428,288,428,285,428,284,427,282,426,281,424,280,425,279,426,277,427,278,428,277,428,276,430,275,430,273,429,272,430,270,430,269,431,268,432,266,432,265,431,264,431,264,431,264,431,263,431,263,432,262,432,261,432,260,433,260,433,260,433,259,434,258,435,256,435,255,435,253,435,253,436,253,436,252,437,251,437,250,437,250,439,249,440,249,441,250,441,251,442,252,442,252,444,251,447,252,447,251,447,249,448,249,448,249,449,248,451,247,451,247]
					}
				]
			},

			{
				"code" : 21,
				"name" : "岐阜県",
				"path" : [
					{
						"coords" : [425,262,424,262,424,261,422,262,421,262,419,263,418,265,417,266,416,266,416,266,416,265,416,264,415,264,414,264,413,266,413,266,413,266,413,267,413,267,413,267,412,270,411,271,411,271,410,273,410,276,412,276,412,278,411,279,409,280,408,280,408,279,403,280,401,280,400,281,400,282,400,282,399,283,399,284,400,285,401,287,402,286,402,287,402,290,401,293,402,296,402,295,402,296,403,295,404,295,405,296,406,297,407,298,408,299,408,299,408,298,408,296,408,295,408,295,409,293,411,292,414,291,415,291,415,291,416,292,417,293,418,294,419,295,420,295,421,295,423,295,424,296,425,296,426,297,427,296,429,295,429,295,429,295,429,294,429,293,429,292,430,292,430,291,430,290,430,288,429,288,428,288,428,285,428,284,427,282,426,281,424,280,425,279,426,277,427,278,428,277,428,276,430,275,430,273,429,272,430,270,430,269,431,268,432,266,432,265,431,264,431,264,430,264,430,264,428,263,427,263,426,262,425,262,425,262]
					}
				]
			},

			{
				"code" : 22,
				"name" : "静岡県",
				"path" : [
					{
						"coords" : [454,293,453,293,452,292,451,296,451,298,450,299,449,299,448,298,448,296,447,295,446,295,445,295,445,294,445,291,445,288,444,285,444,285,444,285,444,285,444,286,444,287,443,287,443,287,443,289,443,290,442,291,442,291,442,291,442,292,441,294,440,294,439,295,437,296,435,297,434,298,434,299,435,299,434,300,434,300,433,301,433,301,432,302,431,304,430,305,430,306,429,307,428,308,427,308,426,310,426,313,426,313,426,313,428,313,428,312,428,310,428,309,428,311,429,310,430,309,429,310,429,312,430,311,429,312,429,313,430,313,432,314,434,314,440,314,444,316,444,315,443,314,444,312,445,311,446,310,447,308,448,307,449,306,450,305,451,305,451,304,451,304,451,304,451,303,451,303,452,302,454,301,456,301,459,302,459,304,458,304,457,304,457,307,457,309,456,310,457,311,456,311,456,312,456,313,456,313,457,314,457,315,458,316,459,316,461,314,462,314,462,314,463,312,464,311,464,310,465,309,466,308,466,306,465,305,465,305,465,304,464,303,465,301,463,300,463,298,462,297,462,296,463,294,462,293,461,293,461,293,457,294,455,294,455,294,455,293,454,293,454,293]
					}
				]
			},

			{
				"code" : 23,
				"name" : "愛知県",
				"path" : [
					{
						"coords" : [429,297,431,297,432,297,433,297,434,298,435,297,434,298,434,299,435,299,434,300,434,300,433,301,433,301,433,301,432,302,431,304,430,305,430,306,429,307,428,308,427,308,426,310,426,312,426,313,426,313,426,313,426,313,419,315,415,315,416,313,417,313,418,313,420,312,421,312,422,311,422,311,422,312,422,312,422,312,422,311,422,311,422,309,421,309,420,309,419,309,419,310,418,309,416,309,415,309,414,308,414,307,414,305,413,306,413,308,414,310,414,312,411,310,411,309,412,308,411,306,411,304,412,302,412,301,411,302,411,302,411,301,410,301,409,301,409,301,409,300,408,299,408,299,408,299,408,298,408,296,408,295,408,295,409,293,411,292,414,291,415,291,415,291,416,292,417,293,418,294,419,295,420,295,421,295,423,295,424,296,425,296,426,297,427,296,429,295,428,295,428,296,429,297,429,297]
					}
				]
			},

			{
				"code" : 24,
				"name" : "三重県",
				"path" : [
					{
						"coords" : [409,302,408,301,408,302,408,302,407,303,407,304,406,306,405,308,404,310,404,311,404,312,404,313,406,315,409,316,411,317,412,319,413,319,412,320,412,320,412,321,411,321,412,321,412,321,412,322,411,323,412,323,411,324,408,324,408,323,409,323,408,323,409,323,408,323,407,323,407,322,406,322,406,322,406,323,405,323,405,324,404,324,404,323,403,324,403,323,402,323,402,326,401,324,401,324,401,325,398,325,397,326,397,326,396,326,397,327,397,328,397,329,396,328,395,329,395,329,396,329,396,330,397,330,396,330,396,330,396,332,395,332,395,333,394,332,394,332,394,334,394,333,393,333,393,334,392,334,391,335,390,337,389,338,388,338,388,338,386,335,386,334,387,332,387,332,388,332,388,332,389,332,389,331,389,331,390,330,391,329,392,330,393,330,392,329,392,328,392,328,392,326,392,325,393,323,393,322,393,322,393,321,392,319,394,318,396,317,395,316,393,314,392,313,393,312,392,311,392,311,393,311,392,310,393,309,392,309,392,308,392,307,393,307,394,305,393,305,393,305,395,305,396,305,397,306,398,305,400,304,401,301,402,298,402,296,402,296,402,295,402,296,403,295,404,295,405,296,406,297,407,298,408,299,408,299,408,299,409,300,409,301,409,301,409,301,409,302,409,302]
					}
				]
			},

			{
				"code" : 25,
				"name" : "滋賀県",
				"path" : [
					{
						"coords" : [396,282,397,282,397,282,397,282,397,282,397,282,397,282,399,282,399,282,399,283,399,283,399,283,399,284,400,285,401,287,402,286,402,287,402,290,401,293,402,296,402,296,402,298,401,301,400,304,398,305,397,306,396,305,395,305,393,305,393,305,394,305,393,307,392,307,392,308,391,307,392,307,391,306,390,305,390,305,389,305,388,303,388,302,387,299,388,296,388,295,388,293,386,291,388,290,389,290,390,289,391,287,393,287,394,286,395,286,396,285,397,283,396,282,396,282,396,282,396,282]
					}
				]
			},

			{
				"code" : 26,
				"name" : "京都府",
				"path" : [
					{
						"coords" : [380,286,380,287,380,288,381,288,381,289,384,290,386,291,386,291,388,293,388,295,388,296,387,299,388,302,388,303,389,305,390,305,390,305,391,306,392,307,391,307,392,308,392,309,391,309,389,308,389,309,387,309,386,309,385,307,385,307,384,305,383,303,382,302,382,302,381,302,381,303,380,302,380,301,379,301,378,300,377,300,377,299,377,299,378,298,377,297,377,296,375,296,375,295,374,295,373,295,373,295,373,294,373,294,372,293,371,293,370,293,368,291,367,289,369,288,370,288,370,286,371,284,369,284,368,285,367,283,367,282,367,281,367,280,368,281,369,280,371,279,372,279,372,278,374,278,375,278,376,278,377,280,377,281,376,281,375,283,375,283,376,284,375,285,376,285,377,286,377,286,378,286,378,286,377,285,378,284,378,284,380,283,381,284,380,285,380,286,380,286]
					}
				]
			},

			{
				"code" : 27,
				"name" : "大阪府",
				"path" : [
					{
						"coords" : [382,302,381,302,381,303,380,302,380,301,379,301,378,300,377,300,377,299,377,299,376,299,377,300,376,301,376,301,377,302,378,302,379,302,378,303,378,306,378,308,378,308,377,309,377,309,377,309,377,311,377,311,377,311,377,312,376,313,377,314,376,315,374,316,373,318,372,319,370,319,369,319,369,319,369,320,369,320,370,321,371,321,372,320,372,320,372,320,372,320,373,320,373,320,375,319,377,319,378,319,379,319,381,319,382,319,382,318,383,317,383,315,383,312,383,310,384,307,385,307,385,307,384,305,383,303,382,302,382,302,382,302]
					}
				]
			},

			{
				"code" : 28,
				"name" : "兵庫県",
				"path" : [
					{
						"coords" : [367,282,367,283,368,285,369,284,371,284,370,286,370,288,369,288,367,289,368,291,370,293,371,293,372,293,373,294,373,294,373,295,373,295,374,295,375,295,375,296,377,296,377,297,378,298,377,299,376,299,377,300,376,301,376,301,377,302,378,302,379,302,378,303,378,306,378,308,377,309,377,309,376,309,375,308,375,309,373,309,372,309,371,310,367,310,365,308,363,307,362,306,360,305,359,306,359,305,358,305,356,305,355,305,355,305,355,306,354,306,353,306,352,306,351,306,351,305,351,305,351,303,350,302,351,301,351,300,351,300,351,299,351,298,352,297,353,294,354,294,354,293,355,291,356,291,357,291,357,290,357,288,357,288,357,287,356,286,356,285,356,282,356,281,356,280,358,280,359,280,360,280,360,280,361,280,362,280,363,280,363,280,364,280,365,280,367,281,367,282,367,282]
					},{
						"name" : "淡路島",
						"coords" : [368,312,367,312,367,312,367,313,365,315,364,317,365,319,365,319,365,320,364,321,362,321,361,322,360,323,360,322,359,322,359,321,359,321,359,321,358,321,358,320,359,320,358,320,359,319,359,318,360,318,361,316,362,315,363,314,366,312,368,312,368,312]
					}
				]
			},

			{
				"code" : 29,
				"name" : "奈良県",
				"path" : [
					{
						"coords" : [389,308,389,309,387,309,386,309,385,307,384,307,383,310,383,312,383,315,383,317,382,318,382,319,382,321,383,322,383,323,383,323,382,323,381,324,380,325,380,326,379,326,379,327,380,328,380,330,380,331,380,332,380,333,380,333,380,334,382,333,383,333,384,333,386,334,386,334,386,335,386,334,387,332,389,331,390,330,391,329,392,330,393,330,392,329,392,328,392,328,392,326,392,325,393,323,393,322,393,322,393,321,392,319,394,318,396,317,395,316,393,314,392,313,393,312,392,311,392,311,393,311,392,310,393,309,392,309,391,309,389,308,389,308]
					}
				]
			},

			{
				"code" : 30,
				"name" : "和歌山県",
				"path" : [
					{
						"coords" : [381,319,382,319,382,321,383,322,383,323,383,323,382,323,381,324,380,325,380,326,379,326,379,327,380,328,380,330,380,331,380,332,380,333,380,333,380,334,382,333,383,333,384,333,386,334,386,334,386,335,388,338,388,338,389,338,389,338,390,338,388,339,388,340,389,341,388,340,387,341,388,341,388,341,388,341,387,342,388,342,388,342,387,343,387,343,387,343,386,344,385,344,383,345,384,345,385,345,384,346,383,345,382,346,383,345,383,345,382,345,380,345,379,344,377,344,377,343,376,343,374,341,374,340,374,340,373,339,373,338,373,338,374,338,374,338,374,337,373,336,372,336,371,335,370,334,369,333,369,332,368,332,367,332,367,331,367,331,367,330,367,329,368,329,369,329,369,328,369,327,367,326,368,326,368,326,369,325,370,325,371,324,370,323,369,322,368,321,368,320,369,319,369,320,370,321,371,321,372,320,372,320,372,320,373,320,373,320,375,319,377,319,378,319,379,319,381,319,381,319]
					}
				]
			},

			{
				"code" : 31,
				"name" : "鳥取県",
				"path" : [
					{
						"coords" : [348,282,352,282,354,281,356,280,356,281,356,282,356,285,356,286,357,287,357,288,357,288,357,290,357,291,356,291,355,291,354,291,353,292,352,292,350,293,349,292,349,291,348,290,348,289,347,289,346,288,346,288,346,287,344,288,342,289,341,290,341,289,341,288,338,287,337,287,336,288,335,289,334,289,334,291,333,291,332,291,331,291,329,293,328,293,328,294,327,294,326,293,324,292,325,292,326,291,326,290,326,289,326,289,327,288,329,288,329,287,330,285,330,285,330,284,330,283,329,283,328,281,328,280,329,280,329,281,331,282,332,283,333,282,338,281,340,282,342,282,346,282,346,282,347,282,348,282,348,282]
					}
				]
			},

			{
				"code" : 32,
				"name" : "島根県",
				"path" : [
					{
						"coords" : [315,281,317,281,316,280,316,280,318,280,322,280,322,279,322,279,324,279,324,278,323,277,325,278,325,277,327,278,328,278,330,279,331,279,331,279,329,280,328,280,328,281,329,283,330,283,330,284,330,285,330,285,329,287,329,288,327,288,326,289,326,289,326,290,326,291,325,292,324,292,324,292,323,293,322,292,321,292,321,292,320,292,319,292,318,292,318,293,317,293,316,294,315,295,314,295,313,296,313,297,314,297,313,298,311,298,310,299,309,299,308,298,308,298,305,299,303,298,302,299,299,300,300,301,300,302,299,303,298,305,297,306,297,307,296,307,295,309,294,311,294,311,293,310,291,311,290,310,290,309,290,308,290,308,290,307,289,307,288,305,288,304,289,303,290,302,289,300,291,300,293,299,294,298,294,297,295,297,296,297,296,296,297,296,297,296,298,295,298,295,299,294,300,293,301,292,303,292,305,291,306,290,307,288,309,287,311,286,313,285,315,284,315,282,314,282,314,282,315,281,315,281]
					},{
						"name" : "隠岐島",
						"coords" : [333,257,334,258,335,259,334,261,333,262,332,262,330,261,330,259,331,258,333,257,333,257]
					},{
						"name" : "西ノ島",
						"coords" : [327,266,326,267,326,267,326,266,326,266,325,266,325,265,324,263,325,263,325,264,325,265,326,265,327,266,327,266]
					},{
						"name" : "中ノ島",
						"coords" : [329,264,328,264,329,265,328,264,328,265,327,266,327,264,327,263,326,264,326,264,326,262,328,262,327,263,327,263,328,263,328,263,329,264,329,264]
					}
				]
			},

			{
				"code" : 33,
				"name" : "岡山県",
				"path" : [
					{
						"coords" : [346,287,346,288,346,288,347,289,348,289,348,290,349,291,349,292,350,293,352,292,353,292,354,291,354,293,354,294,353,294,352,297,351,298,351,299,351,300,351,300,351,301,350,302,351,303,351,305,351,305,350,306,347,309,346,309,345,309,345,309,345,308,344,309,343,308,343,309,344,309,344,310,344,311,344,310,344,311,344,313,343,311,343,311,342,312,341,313,340,312,339,312,339,313,339,313,338,312,337,311,337,312,336,312,336,311,336,310,336,310,335,310,335,310,335,311,334,311,334,311,333,311,332,311,332,310,331,310,331,311,331,311,330,311,330,310,330,310,330,309,330,308,329,306,329,305,329,303,329,301,328,300,328,298,328,297,328,296,329,296,328,295,328,294,328,293,329,293,331,291,332,291,333,291,334,291,334,289,335,289,336,288,337,287,338,287,341,288,341,289,341,290,342,289,344,288,346,287,346,287]
					}
				]
			},

			{
				"code" : 34,
				"name" : "広島県",
				"path" : [
					{
						"coords" : [324,292,324,292,323,293,322,292,321,292,321,292,320,292,319,292,318,292,318,293,317,293,316,294,315,295,314,295,313,296,313,297,314,297,313,298,311,298,310,299,309,299,308,298,308,298,305,299,303,298,302,299,299,300,300,301,300,302,299,303,298,305,297,306,297,307,297,307,297,309,297,310,298,312,300,315,300,315,300,315,300,315,300,315,300,314,301,313,302,313,301,314,301,314,302,314,303,314,303,313,304,313,303,312,303,312,303,311,304,311,304,311,306,311,306,312,307,312,308,312,307,312,307,313,307,315,308,315,308,315,307,316,306,317,307,315,306,313,305,314,305,314,304,314,304,315,305,316,305,316,305,318,306,318,305,318,305,319,306,319,307,319,307,320,307,320,308,320,308,319,308,318,308,318,307,318,307,318,308,318,307,317,308,316,309,316,310,316,310,317,311,317,311,317,311,317,312,318,312,318,313,318,313,318,314,317,313,317,313,317,311,316,312,316,313,315,313,315,314,314,315,314,315,314,316,314,317,314,319,314,321,313,321,312,323,312,324,312,323,313,322,314,322,314,321,316,321,316,323,315,323,315,323,315,323,316,324,315,324,314,323,314,325,313,327,313,326,314,325,314,327,314,328,314,328,313,329,312,329,311,329,311,330,311,330,310,330,310,330,309,330,308,329,306,329,305,329,303,329,301,328,300,328,298,328,297,328,296,329,296,328,295,328,294,327,294,326,293,324,292,324,292]
					},{
						"name" : "大崎上島",
						"coords" : [315,315,317,315,317,314,317,315,317,316,316,317,315,317,315,316,315,315,315,315]
					}
				]
			},

			{
				"code" : 35,
				"name" : "山口県",
				"path" : [
					{
						"coords" : [287,301,287,300,288,300,289,300,289,300,289,300,290,302,289,303,288,304,288,305,289,307,290,307,290,308,290,308,290,309,290,310,291,311,293,310,294,311,294,311,295,309,296,307,297,307,297,307,297,309,297,310,298,312,300,315,300,315,300,315,300,315,300,317,300,317,300,317,299,319,299,321,299,322,299,322,300,322,301,323,302,324,302,324,302,323,304,323,304,324,303,324,302,325,302,325,301,325,300,324,299,325,298,325,298,325,298,324,298,323,298,323,298,322,297,322,297,324,297,325,296,325,296,325,296,324,295,323,293,323,293,322,292,321,290,320,290,320,290,321,289,320,288,320,289,319,290,319,289,318,288,317,286,318,286,318,285,318,284,318,284,317,283,319,282,318,282,317,281,318,280,318,279,318,279,319,279,318,279,317,278,319,276,319,276,321,276,320,275,319,274,319,274,318,274,318,274,318,274,317,273,317,272,316,271,315,271,316,269,317,268,318,267,319,267,318,268,317,268,316,268,315,267,313,268,312,269,310,269,308,269,307,269,306,270,306,271,306,272,305,271,305,270,305,271,305,272,304,275,305,275,305,275,306,276,306,277,306,277,306,278,306,279,306,280,306,280,306,281,306,281,306,281,305,282,305,282,304,284,303,285,302,286,301,286,301,287,301,287,301]
					},{
						"name" : "長島",
						"coords" : [295,325,295,325,295,326,294,326,295,325,295,325,295,325]
					}
				]
			},

			{
				"code" : 36,
				"name" : "徳島県",
				"path" : [
					{
						"coords" : [346,322,345,323,344,323,344,323,342,324,341,324,341,323,340,322,339,323,338,323,337,323,336,324,335,324,334,325,334,325,334,325,334,326,334,327,334,327,334,328,333,329,336,330,337,330,338,330,338,331,339,332,340,331,341,331,342,331,342,335,343,335,344,336,345,337,344,338,345,339,347,340,348,340,348,339,348,339,349,339,350,338,350,337,350,337,351,337,352,336,354,336,355,334,356,334,358,333,359,332,359,332,358,332,357,332,357,331,358,330,357,326,356,327,356,326,356,325,357,323,358,321,358,320,357,320,356,320,356,321,353,321,353,322,352,322,351,322,348,322,346,322,346,322]
					}
				]
			},

			{
				"code" : 37,
				"name" : "香川県",
				"path" : [
					{
						"coords" : [347,315,347,315,347,316,347,317,347,316,348,316,348,316,348,316,348,317,349,317,349,317,349,318,349,319,350,319,351,319,351,320,352,319,352,320,353,321,353,321,353,321,353,321,353,322,352,322,351,322,348,322,346,322,345,323,344,323,344,323,342,324,341,324,341,323,340,323,340,322,339,323,338,323,337,323,336,324,335,324,334,325,334,325,334,325,334,325,333,324,332,324,333,323,333,322,334,320,333,318,332,317,333,317,334,318,335,318,336,318,337,317,338,316,339,315,339,315,340,316,340,315,340,315,341,314,343,315,344,316,344,316,345,316,345,315,346,315,346,315,347,315,347,315]
					},{
						"name" : "小豆島",
						"coords" : [350,311,352,311,352,311,352,311,351,314,350,314,350,313,349,314,348,314,349,314,349,313,347,313,347,313,347,312,347,311,348,311,350,311,350,311]
					},{
						"name" : "豊島",
						"coords" : [345,313,344,312,345,312,346,313,345,313,345,313]
					}
				]
			},

			{
				"code" : 38,
				"name" : "愛媛県",
				"path" : [
					{
						"coords" : [317,319,319,324,321,326,323,325,324,325,325,325,325,324,327,325,329,325,331,325,332,324,332,324,333,324,334,325,334,325,334,325,334,326,334,327,334,327,334,328,333,329,332,328,331,328,330,328,329,330,328,330,327,329,326,329,324,329,324,329,323,330,322,330,322,330,321,330,321,331,320,332,320,333,318,334,318,334,318,335,318,335,318,336,318,336,317,337,316,338,313,338,312,338,312,340,313,342,312,343,310,344,310,345,309,345,307,347,306,346,306,347,306,349,306,351,306,352,306,352,306,353,306,353,305,353,304,354,304,353,303,353,303,353,303,353,302,352,302,353,302,354,301,353,301,352,301,352,301,351,302,351,302,351,302,351,302,350,301,349,301,349,300,349,300,350,299,350,299,349,300,349,301,348,301,349,301,347,302,347,301,346,301,345,300,345,300,345,301,344,302,345,304,344,303,344,302,343,302,342,303,342,302,341,300,341,300,341,301,340,301,340,301,339,301,339,301,338,301,337,302,337,301,337,300,336,299,337,299,336,296,338,295,338,294,339,294,339,294,339,294,338,293,339,292,339,293,338,295,337,296,337,297,336,298,336,300,336,302,335,305,332,308,331,309,329,310,326,310,325,311,325,311,325,312,323,315,321,316,321,316,320,317,319,317,319]
					},{
						"name" : "大三島",
						"coords" : [319,315,320,315,319,317,317,318,317,317,318,317,318,316,318,315,319,315,319,315]
					},{
						"name" : "伯方島",
						"coords" : [320,317,320,317,321,317,321,318,321,318,321,318,321,318,321,318,320,317,320,317]
					},{
						"name" : "中島",
						"coords" : [309,322,309,323,309,323,308,323,308,323,309,322,309,322,309,322]
					},{
						"name" : "大島",
						"coords" : [321,318,321,319,319,320,319,320,319,319,320,318,321,318,321,318,321,318]
					}
				]
			},

			{
				"code" : 39,
				"name" : "高知県",
				"path" : [
					{
						"coords" : [340,331,341,331,342,331,342,335,343,335,344,336,345,337,344,338,345,339,347,340,348,340,347,341,345,346,343,348,343,347,343,347,342,347,342,346,342,345,341,344,341,344,341,343,338,340,336,339,334,339,331,339,330,339,329,340,328,340,327,340,327,341,326,342,325,342,325,342,324,342,323,343,323,342,322,343,321,343,322,344,321,346,321,347,320,347,320,348,320,349,319,348,318,350,318,350,317,351,317,352,316,352,316,351,315,352,314,353,314,354,314,356,313,356,313,357,313,358,314,359,313,360,312,360,312,359,312,359,311,358,308,359,306,358,305,358,305,358,305,359,304,358,304,358,304,357,305,357,305,355,307,354,306,354,306,354,306,353,306,353,306,352,306,352,306,351,306,349,306,347,306,346,307,347,309,345,310,345,310,344,312,343,313,342,312,340,312,338,313,338,316,338,317,337,318,336,318,336,318,335,318,335,318,334,318,334,320,333,320,332,321,331,321,330,322,330,322,330,323,330,324,329,324,329,326,329,327,329,328,330,329,330,330,328,331,328,332,328,333,329,336,330,337,330,338,330,338,331,339,332,340,331,340,331]
					}
				]
			},

			{
				"code" : 40,
				"name" : "福岡県",
				"path" : [
					{
						"coords" : [270,318,270,319,270,319,269,320,269,321,270,326,270,327,272,328,272,329,272,329,272,329,272,330,272,330,272,331,271,331,269,331,266,331,265,332,264,332,264,333,264,334,263,335,263,336,263,337,262,337,262,337,262,339,263,339,262,341,262,342,262,342,262,342,260,341,258,340,257,341,256,341,255,341,254,342,253,343,253,343,252,343,252,343,251,343,251,341,251,340,250,339,250,338,250,338,250,338,250,337,251,337,252,336,253,336,253,336,253,335,255,334,255,334,256,333,255,331,254,331,253,332,253,332,253,331,251,330,248,328,247,328,246,328,244,328,244,328,245,327,246,327,247,326,247,326,247,325,246,325,246,325,247,325,248,324,248,324,249,324,249,323,249,323,250,324,250,325,250,325,251,326,252,326,254,325,254,325,254,324,254,323,253,323,253,323,254,323,255,322,256,321,255,320,256,320,256,320,256,319,257,319,258,318,258,318,259,318,261,318,262,317,262,317,262,317,263,317,264,318,265,318,266,318,266,318,266,319,267,319,268,319,268,318,270,318,270,318]
					}
				]
			},

			{
				"code" : 41,
				"name" : "佐賀県",
				"path" : [
					{
						"coords" : [253,332,254,331,255,331,256,333,255,334,255,334,253,335,253,336,253,336,252,336,251,337,250,337,250,338,250,338,250,338,250,339,248,338,247,337,246,338,245,339,245,340,246,342,246,343,246,343,246,344,244,343,244,343,243,342,242,341,241,340,240,339,240,338,240,338,240,337,239,336,237,335,237,333,237,332,237,331,237,331,238,331,238,331,238,331,238,332,239,332,239,331,239,330,239,329,239,329,239,328,238,327,239,327,239,328,240,327,240,326,240,325,240,325,240,324,240,325,241,325,243,326,242,328,242,327,242,328,244,328,244,328,244,328,246,328,247,328,248,328,251,330,253,331,253,332,253,332,253,332]
					}
				]
			},

			{
				"code" : 42,
				"name" : "長崎県",
				"path" : [
					{
						"coords" : [246,344,244,345,243,345,244,346,244,347,245,346,248,346,249,348,249,351,248,352,246,353,245,353,244,354,244,354,243,354,243,354,243,353,242,352,243,351,244,350,244,349,244,349,243,348,242,348,239,348,238,350,236,351,234,353,233,353,233,353,233,352,234,351,234,349,236,349,235,348,235,348,235,347,234,346,234,346,234,346,234,346,234,347,232,342,232,342,232,341,232,340,233,337,234,337,234,338,235,339,235,339,235,339,235,340,235,340,236,341,236,342,235,344,237,345,237,345,237,344,238,345,240,346,239,343,239,342,239,340,238,339,238,339,237,340,236,339,236,338,236,339,235,337,235,337,235,336,234,337,233,337,233,337,233,336,234,336,233,335,233,335,233,335,232,334,232,332,232,331,232,330,232,330,232,329,232,330,231,330,231,331,230,331,230,332,229,333,228,334,227,334,226,333,227,333,227,333,227,333,227,332,228,332,228,332,228,331,229,331,229,330,229,329,230,329,232,328,230,328,231,328,232,328,232,328,233,329,234,329,235,329,235,328,235,329,235,330,236,330,237,329,238,330,238,331,238,331,237,331,237,331,237,332,237,333,237,335,239,336,240,337,240,338,240,338,240,339,241,340,242,341,243,342,244,343,244,343,246,344,246,344,246,344]
					},

					{
						"name" : "五島列島",
						"subpath" : [
							{
								"name" : "的山大島",
								"coords" : [221,329,222,330,221,330,220,329,221,329,221,329,221,329]
							},{
								"name" : "対馬",
								"coords" : [236,291,237,291,237,292,237,293,237,294,236,295,234,297,234,297,234,298,234,299,233,299,234,300,234,301,233,301,232,302,231,302,231,304,230,305,229,307,228,307,228,307,228,306,227,306,227,307,227,306,227,305,228,302,228,301,229,300,229,300,230,301,230,301,231,300,231,300,230,299,230,299,231,298,231,297,231,296,232,295,233,294,233,294,232,294,232,293,234,291,236,291,236,291]
							},{
								"name" : "福江島",
								"coords" : [211,342,211,343,212,344,212,344,211,344,212,346,212,347,211,347,210,346,209,347,209,348,209,348,208,348,208,347,207,347,206,347,205,346,205,345,206,346,206,346,207,345,206,344,207,344,207,343,207,342,208,341,208,342,209,343,209,343,210,342,211,342,211,342,211,342]
							},{
								"name" : "中通島",
								"coords" : [219,331,219,331,220,331,221,331,221,332,221,332,221,333,220,333,220,334,220,336,220,336,219,337,219,337,219,338,220,337,221,338,221,339,219,339,219,340,219,341,219,341,218,342,218,342,218,342,217,343,217,342,217,341,216,341,216,341,215,341,215,341,215,342,214,343,214,342,214,342,214,341,213,341,213,342,212,343,212,342,212,341,212,341,213,341,213,340,213,340,214,340,215,340,215,340,215,340,215,340,216,340,216,340,216,340,215,339,216,339,216,339,217,338,217,338,218,338,218,337,218,337,218,336,219,336,219,336,219,335,219,335,220,333,220,333,220,332,219,331,219,331]
							},{
								"name" : "壱岐島",
								"coords" : [239,316,239,316,240,316,240,317,240,318,240,318,239,318,240,318,240,319,239,319,238,320,237,319,236,319,236,318,237,318,237,318,237,317,237,316,237,317,237,316,237,315,238,315,239,316,239,316]
							}
						]
					}
				]
			},

			{
				"code" : 43,
				"name" : "熊本県",
				"path" : [
					{
						"coords" : [268,341,270,343,270,344,271,345,271,346,271,347,271,349,272,351,272,352,272,352,271,352,270,353,269,354,268,356,267,356,267,356,266,357,266,358,265,358,264,358,263,360,263,362,264,363,264,363,264,364,264,365,265,366,263,367,263,368,264,370,263,370,262,370,261,371,260,371,258,371,257,371,256,371,255,371,254,371,254,371,254,371,254,371,253,369,252,368,251,368,250,368,249,369,247,369,246,369,246,368,246,368,246,368,246,367,246,367,246,366,247,365,249,363,250,361,252,360,252,359,252,359,252,358,252,358,252,358,252,357,255,355,253,355,251,355,251,355,250,354,250,356,248,356,249,355,250,354,251,354,253,353,253,352,254,350,253,347,252,346,251,345,251,343,252,343,252,343,253,343,253,343,254,342,255,341,256,341,257,341,258,340,260,341,262,342,262,342,263,343,264,344,265,345,266,344,266,343,266,343,265,341,266,341,268,341,268,341]
					},{
						"name" : "天草諸島",
						"coords" : [240,355,240,355,240,356,241,355,242,355,243,355,243,358,245,358,246,357,247,357,249,357,249,357,250,357,249,358,249,360,247,361,247,361,244,360,244,360,244,359,243,359,243,360,243,360,243,361,242,362,241,362,241,363,240,363,240,364,240,364,239,365,238,365,238,366,238,366,237,366,237,366,237,366,237,366,237,366,237,365,237,365,237,364,237,364,237,364,236,363,238,362,237,360,239,358,239,356,239,355,240,355,240,355]
					}
				]
			},

			{
				"code" : 44,
				"name" : "大分県",
				"path" : [
					{
						"coords" : [281,328,280,328,278,330,277,330,276,330,274,329,273,329,273,328,272,328,272,328,272,329,272,329,272,329,272,330,272,330,272,331,271,331,269,331,266,331,265,332,264,332,264,333,264,334,263,335,263,336,263,337,262,337,262,337,262,339,263,339,262,341,262,342,262,342,262,342,262,342,263,343,264,344,265,345,266,344,266,343,266,343,265,341,266,341,268,341,270,343,270,344,271,345,271,346,271,347,271,349,272,351,272,352,272,352,272,352,273,352,274,353,275,352,276,353,277,354,278,354,280,355,281,355,282,354,283,353,284,354,285,355,285,356,285,357,285,357,285,357,285,356,286,356,285,356,286,356,287,355,287,355,288,355,289,354,288,353,289,352,290,351,292,351,291,351,290,351,290,351,289,350,289,351,288,350,287,350,287,349,288,348,289,348,290,347,290,347,290,346,290,346,289,347,289,347,288,346,288,347,286,346,288,345,287,345,286,344,286,343,287,342,288,341,286,341,285,341,284,341,283,340,282,340,279,340,279,337,279,337,280,337,281,337,282,337,282,337,282,336,283,336,284,336,284,336,285,334,285,332,285,329,283,328,282,328,281,328,281,328]
					}
				]
			},

			{
				"code" : 45,
				"name" : "宮崎県",
				"path" : [
					{
						"coords" : [285,355,285,356,285,357,285,357,285,358,284,358,284,358,283,359,282,360,281,361,280,361,281,362,280,363,280,364,279,363,279,364,279,364,279,365,279,365,278,365,278,366,278,367,277,367,276,369,275,371,273,376,271,381,271,382,271,382,272,384,271,385,271,387,269,388,269,389,269,389,269,389,269,389,268,390,268,392,268,392,267,393,267,393,266,394,267,395,266,395,265,394,265,394,265,394,264,393,264,392,263,392,262,391,262,391,262,391,262,390,262,390,263,390,263,387,263,386,262,386,262,386,261,385,260,385,260,384,260,384,260,383,260,382,259,382,259,381,258,380,257,379,257,378,257,376,255,375,255,373,254,372,254,372,254,372,254,371,254,371,254,371,254,371,254,371,255,371,256,371,257,371,258,371,260,371,261,371,262,370,263,370,264,370,263,368,263,367,265,366,264,365,264,364,264,363,264,363,263,362,263,360,263,359,264,358,265,358,266,358,266,357,267,356,267,356,268,356,269,354,270,353,271,352,272,352,272,352,273,352,274,353,275,352,276,353,277,354,278,354,280,355,281,355,282,354,283,353,284,354,285,355,285,355]
					}
				]
			},

			{
				"code" : 46,
				"name" : "鹿児島県",
				"path" : [
					{
						"coords" : [254,372,254,372,254,372,254,371,254,371,253,369,252,368,251,368,250,368,249,369,247,369,246,369,246,368,246,368,246,368,246,367,245,368,245,368,244,368,244,369,243,368,241,368,241,367,241,367,242,367,241,366,242,364,242,363,241,364,241,364,241,364,241,365,240,365,240,365,239,365,239,366,239,368,240,368,240,368,241,370,241,371,240,372,241,372,241,373,240,376,239,377,239,378,240,379,240,379,242,383,241,387,238,389,238,389,238,388,237,388,235,388,238,391,237,391,238,392,237,392,238,393,238,394,239,394,241,394,243,395,244,396,244,397,245,397,246,397,246,398,247,398,247,397,247,397,247,397,248,396,249,395,248,394,247,393,246,388,247,387,248,385,249,384,250,383,249,382,250,382,251,382,253,382,254,383,254,385,253,386,252,386,252,386,251,384,250,384,249,385,249,386,250,387,251,387,251,388,251,389,251,390,252,393,252,395,251,397,250,399,249,400,248,400,248,401,248,401,248,401,247,402,249,402,250,401,251,401,252,401,254,401,255,400,257,399,257,398,258,398,259,397,260,397,261,396,260,396,260,396,260,395,258,394,259,392,261,391,262,391,262,391,262,390,263,390,263,387,263,386,262,386,262,386,261,385,260,385,260,384,260,383,260,382,259,382,259,381,258,380,257,379,257,378,257,376,255,375,255,373,254,372,254,372]
					},{
						"name" : "種子島",
						"coords" : [250,422,250,423,249,422,249,420,250,419,251,418,253,414,254,412,254,412,255,411,255,411,256,409,257,409,257,412,256,414,256,415,255,417,254,418,253,419,253,420,253,422,252,422,250,422,250,422]
					},{
						"name" : "屋久島",
						"coords" : [244,423,242,425,239,425,237,422,237,419,238,419,239,419,240,418,242,419,244,421,244,423,244,423]
					},{
						"name" : "下瓶島",
						"coords" : [229,378,228,378,228,379,227,380,225,379,226,379,226,379,228,377,229,377,229,376,229,376,230,376,230,377,229,377,229,378,229,378,229,378]
					},{
						"name" : "上瓶島",
						"coords" : [231,373,232,374,233,375,233,374,233,375,233,375,232,376,231,375,231,374,231,374,231,373,231,373]
					},

					{
						"name" : "奄美諸島",
						"subpath" : [
							{
								"name" : "徳之島",
								"coords" : [187,488,187,489,187,491,187,493,186,494,185,495,184,494,183,492,184,492,184,491,184,490,184,488,184,487,185,487,187,488,187,488,187,488]
							},{
								"name" : "与路島",
								"coords" : [193,485,192,485,192,484,193,484,193,485,193,485]
							},{
								"name" : "請島",
								"coords" : [195,486,194,485,194,484,195,484,195,485,196,485,195,486,195,486]
							},{
								"name" : "与論島",
								"coords" : [168,510,168,511,167,511,167,510,168,510,168,510]
							},{
								"name" : "沖永良部島",
								"coords" : [172,500,172,500,175,501,177,500,176,501,174,502,173,503,171,501,172,500,172,500]
							},{
								"name" : "加計呂麻島",
								"coords" : [195,480,195,480,196,480,195,480,195,480,196,481,196,482,198,483,198,484,197,484,197,484,196,484,196,484,196,484,195,483,194,484,194,483,195,482,194,481,194,480,195,480,195,480]
							},{
								"name" : "奄美大島",
								"coords" : [195,478,197,478,196,477,197,476,198,476,199,475,200,475,201,475,202,475,202,475,203,475,204,475,205,474,206,474,207,473,208,473,207,474,207,474,208,474,207,475,208,475,208,474,208,473,209,472,210,472,210,473,210,475,209,476,207,476,206,477,205,478,203,478,202,478,202,479,202,480,202,481,201,481,200,482,199,482,199,482,199,483,199,484,198,483,197,481,196,480,193,478,195,478,195,478]
							},{
								"name" : "喜界島",
								"coords" : [216,481,215,481,214,480,216,479,217,479,218,479,217,480,217,480,216,481,216,481]
							}
						]
					}

				]
			},

			{
				"code" : 47,
				"name" : "沖縄県",
				"path" : [
					{
						"name" : "沖縄本島",
						"coords" : [153,521,152,520,155,521,157,519,159,518,160,516,161,515,162,516,162,518,162,520,161,520,161,520,160,521,158,522,157,522,156,523,156,524,154,525,153,524,153,524,152,525,151,525,151,526,150,526,149,526,148,526,147,526,147,527,147,529,148,530,148,530,148,531,147,530,147,529,146,529,146,530,145,531,144,532,144,533,145,534,142,536,140,536,140,535,140,534,140,533,140,532,140,532,141,531,141,531,142,530,143,528,143,525,145,526,146,525,147,524,148,524,149,524,149,524,150,523,151,523,151,522,151,522,150,521,149,520,149,519,150,519,150,518,151,518,153,520,153,521,153,521]
					},{
						"name" : "多良間島",
						"coords" : [49,556,51,556,52,557,50,558,49,556,49,556]
					},{
						"name" : "宮古島",
						"coords" : [66,555,69,553,70,557,72,561,67,560,66,557,65,556,64,553,66,555,66,555]
					},{
						"name" : "伊是名島",
						"coords" : [153,511,153,511,153,512,152,511,153,511,153,511]
					},{
						"name" : "伊平屋島",
						"coords" : [154,508,156,507,154,509,154,509,153,510,153,509,154,508,154,508]
					},

					{
						"name" : "八重山諸島",
						"subpath" : [
							{
								"name" : "与那国島",
								"coords" : [1,549,4,549,5,551,3,551,1,549,1,549]
							},{
								"name" : "波照間島",
								"coords" : [19,567,22,567,22,570,20,569,19,567,19,567]
							},{
								"name" : "西表島",
								"coords" : [22,558,29,560,27,563,25,563,22,561,22,558,22,558]
							},{
								"name" : "石垣島",
								"coords" : [42,556,40,560,37,563,34,563,31,558,35,559,36,558,42,556,42,556]
							}
						]
					}
				]
			}
		];

		var	definition_of_english_name = {
			 1 : "Hokkaido",   2 : "Aomori",     3 : "Iwate",     4 : "Miyagi",     5 : "Akita",
			 6 : "Yamagata",   7 : "Fukushima",  8 : "Ibaraki",   9 : "Tochigi",   10 : "Gunma",
			11 : "Saitama",   12 : "Chiba",     13 : "Tokyo",    14 : "Kanagawa",  15 : "Niigata",
			16 : "Toyama",    17 : "Ishikawa",  18 : "Fukui",    19 : "Yamanashi", 20 : "Nagano",
			21 : "Gifu",      22 : "Shizuoka",  23 : "Aichi",    24 : "Mie",       25 : "Shiga",
			26 : "Kyoto",     27 : "Osaka",     28 : "Hyogo",    29 : "Nara",      30 : "Wakayama",
			31 : "Tottori",   32 : "Shimane",   33 : "Okayama",  34 : "Hiroshima", 35 : "Yamaguchi",
			36 : "Tokushima", 37 : "Kagawa",    38 : "Ehime",    39 : "Kochi",     40 : "Fukuoka",
			41 : "Saga",      42 : "Nagasaki",  43 : "Kumamoto", 44 : "Oita",      45 : "Miyazaki",
			46 : "Kagoshima", 47 : "Okinawa"
		};

		var	points_arr = [];
		for(var	prf_idx=0;prf_idx<definition_of_prefectures.length;prf_idx++ ) {
			if( ( typeof code == 'number' && definition_of_prefectures[prf_idx].code == code ) ||
				( typeof code == 'string' && definition_of_prefectures[prf_idx].name == code ) ) {
				var	prefecture = definition_of_prefectures[prf_idx];
				for(var	pth_idx=0;pth_idx<prefecture.path.length;pth_idx++ ) {
					var	path = prefecture.path[pth_idx];
					if( path.hasOwnProperty('coords') ) {
						var	points = [];
						for(var	crd_idx=0;crd_idx<path.coords.length-1;crd_idx+=2 ) {
							var	x = path.coords[crd_idx];
							var	y = path.coords[crd_idx+1];
							points.push([x,y]);
						}
						if( points.length > 0 )	points_arr.push(points);
					}
					if( path.hasOwnProperty('subpath') ) {
						for(var	sub_idx=0;sub_idx<path.subpath.length;sub_idx++ ) {
							var	subpath = path.subpath[sub_idx];
							var	points = [];
							for(var	crd_idx=0;crd_idx<subpath.coords.length-1;crd_idx+=2 ) {
								var	x = subpath.coords[crd_idx];
								var	y = subpath.coords[crd_idx+1];
								points.push([x,y]);
							}
							if( points.length > 0 )	points_arr.push(points);
						}
					}
				}
			}
		}
		return points_arr;
	}
};

/* ======================================================================
	CanvasObject/paths.js
   ====================================================================== */
//ここでは close path を描画する。close path は1次元(線)、２次元(面)がある。
//２次元トーラスを考えたとき、最も簡単な close pathは三角形、四角形、円など
//である。
//これは種数=0のトーラスである。種数=1はドーナツ型になる。
//CanvasObject.shape.paths の最初のinputのpoint_set_globalには種数=0のデータ
//セットを受け付ける。種数=1以降はadd_point_genus()で受け付ける。
CanvasObject.shape.paths = CanvasObject.Class({
	super:null,
	path_type:true,	//close path
	//[own point data]
	initialize: function( canvas, point_set_global, path_type, name ) {
		//	path_type : true=close path(default), false=open path
		this.path_type = (typeof path_type == "undefined" &&
			path_type != false ) ? true : false;
		this.point_genus_for_draw = [];
		this.point_genus = [];
		this.bind_points_set_local = [];
		this.super = new CanvasObject.shape.private_base(
			canvas, ( point_set_global )
			? CanvasObject.shape.centroid(point_set_global) : [0,0]
			//anchorPoint
			, (name) ? name : this.CLASS_NAME + "_" + ++this.SEQUENCE[0]
		);
		//種数=0の座標登録
		if( point_set_global )	this.add_point_genus(point_set_global);
		this.private_RtScCalc();
		this.super.push(this);
	},
	//-------------------------------------------------------------------------
	/*(01)*/	getCanvas				: function()		{return this.super.getCanvas();},
	/*(02)*/	getCanvasElement		: function()		{return this.super.getCanvasElement();},
	/*(03)*/	getContext				: function()		{return this.super.getContext();},
	/*(04)*/	push					: function(o)		{return this.super.push(o);},
	/*(05)*/	pop						: function(o)		{return this.super.pop(o);},
	/*(06)*/	getName					: function()		{return	this.super.getName();},
	/*(07)*/	setStrokeColor			: function(rgba)	{		this.super.setStrokeColor(rgba);	return this;},
	/*(08)*/	getStrokeColor			: function()		{return	this.super.getStrokeColor();},
	/*(09)*/	setFillColor			: function(rgba)	{		this.super.setFillColor(rgba);		return this;},
	/*(10)*/	getFillColor			: function()		{return	this.super.getFillColor();},
	/*(11)*/	setFillPattern			: function(i,r)		{		this.super.setFillPattern(i,r);		return this;},
	/*(12)*/	setShadowColor			: function(rgba)	{		this.super.setShadowColor(rgba);	return this;},
	/*(12)*/	getShadowColor			: function()		{return this.super.getShadowColor();},
	/*(13)*/	setShadowOffset			: function(x,y)		{		this.super.setShadowOffset(x,y);	return this;},
	/*(13)*/	getShadowOffset			: function()		{return this.super.getShadowOffset();},
	/*(14)*/	setShadowBlur			: function(b)		{		this.super.setShadowBlur(b);		return this;},
	/*(14)*/	getShadowBlur			: function()		{return	this.super.getShadowBlur();},
	/*(15)*/	setCompositeOperation	: function(co)		{		this.super.setCompositeOperation(co);return this;},
	/*(16)*/	setLineWidth			: function(w)		{		this.super.setLineWidth(w);			return this;},
	/*(17)*/	getLineWidth			: function()		{return this.super.getLineWidth();},
	/*(18)*/	setLineCap				: function(c)		{		this.super.setLineCap(c);			return this;},
	/*(19)*/	setLineJoin				: function(j)		{		this.super.setLineJoin(j);			return this;},
	/*(20)*/	setMiterLimit			: function(m)		{		this.super.setMiterLimit(m);		return this;},
	/*(21)*/	setFont					: function(f)		{		this.super.setFont(f);				return this;},	//non-use
	/*(22)*/	setTextAlign			: function(al)		{		this.super.setTextAlign(al);		return this;},	//non-use
	/*(23)*/	setTextBaseline			: function(bl)		{		this.super.setTextBaseline(bl);		return this;},	//non-use
	/*(24)*/	setLayer				: function(z)		{		this.super.setLayer(z);				return this;},
	/*(25)*/	getLayer				: function()		{return	this.super.getLayer();},
	/*(26)*/	setScale				: function(x,y)		{
					this.super.setScale(x,y);
					if( CanvasObject.shape.PATHS_ROTATION_MATRIX_USE ) {
					}else{
						this.private_RtScCalc();
					}
					return this;
				},
	/*(27)*/	getScale				: function()		{return	this.super.getScale();},
	/*(28)*/	setRotate				: function(a)		{
					this.super.setRotate(a);
					if( CanvasObject.shape.PATHS_ROTATION_MATRIX_USE ) {
					}else{
						this.private_RtScCalc();
					}
					return this;
				},
	/*(29)*/	getRotate				: function()		{return this.super.getRotate();},
	/*(30)*/	setAnchorPoint			: function(xy)		{
					this.super.setAnchorPoint(xy);
					//this.super.anchor_point_nextをset
					//bind中のAnchorPointは this.super.bind_point_link_gloval
					if( this.super.bind_point_link_gloval &&
						xy != this.super.bind_point_link_gloval ) {
						consol.log("["+this.CLASS_NAME+"]"
							+ "setAnchorPoint: [warning] "
							+ "bind中にも関わらず別のAnchorPont"
							+ Array_prototype_toCoordinatesString(xy)+"への変更はできません。"
							+ "現在のAnchoPoint"
							+ Array_prototype_toCoordinatesString(this.super.anchor_point_next)
							+ "です。");
						return this;
					}
					//[vertex]
					if(	this.super.anchor_point_next[0]
							!= this.super.anchor_point[0] ||
						this.super.anchor_point_next[1]
							!= this.super.anchor_point[1] ) {
					//anchorPointを回転中心に移動し、相対座標を再算出
						for(var	gns=0;gns<this.point_genus.length;gns++) {
							CanvasObject.shape.point_re_normalization(
								 this.point_genus[gns]
								,this.super.anchor_point
								,this.super.anchor_point_next);
						}
						this.setTranslate(this.super.anchor_point_next);
						this.private_RtScCalc();
					}
					return this;
				},
	/*(31)*/	getAnchorPoint			: function()		{return	this.super.getAnchorPoint();},
	/*(32)*/	setTranslate		: function(xy)		{
					this.super.setTranslate(xy);
					this.private_BondingCalc();
					return this;
				},
	bind_points_set_local:null,			//parent: normalization data
	/*(33)*/	private_bind_link		: function(xy, opposite_object, opposite_option)		{
					//raw data
					//save system reference
					this.super.private_bind_link(
							xy, opposite_object, opposite_option);
					var	bind_point_local = [xy[0],xy[1]];
					CanvasObject.shape.point_re_normalization(
						[bind_point_local], [0,0], this.super.anchor_point);
					//値保持.計算元データとする
					this.bind_points_set_local.push(bind_point_local);
					return this;
				},
	/*(34)*/	bind					: function(o, xy, p)	{
					this.super.bind(o, xy, this, p);
					//bind後は bind_point_link_gloval がAnchorPoint。
					//今後は bind_point_link_gloval が変換されたら、
					//AnchorPointに反映させる
					this.setAnchorPoint(this.super.bind_point_link_gloval);
					return this;
				},
	/*(35)*/	getxywh					: function()		{
					// x1:最も左の点 y1:最も上の点
					// x2:最も右の点 y2:最も下の点
					// gx:重心       gy:重心       (anchorPoint座標)
					var	x1=0,y1=0,x2=0,y2=0,gx=0,gy=0,num=0;
					if(this.point_genus.length > 0 ) {
						var	point_set_local = this.point_genus[0];
						x1 = point_set_local[0][0];	//Initial value
						y1 = point_set_local[0][1];
						x2 = x1;
						y2 = y1;
						for(var	gns=0;gns<this.point_genus.length;gns++) {
							var	point_set_local = this.point_genus[gns];
							for(var	pnt=0;pnt<point_set_local.length;pnt++) {
								num++;
								gx+= point_set_local[pnt][0];
								gy+= point_set_local[pnt][1];
								x1 = Math.min(x1, point_set_local[pnt][0]);
								y1 = Math.min(y1, point_set_local[pnt][1]);
								x2 = Math.max(x2, point_set_local[pnt][0]);
								y2 = Math.max(y2, point_set_local[pnt][1]);
							}
						}
					}
					if( num != 0 ) {
						gx/=num;
						gy/=num;
					}
					return {
								 x1:x1+this.super.anchor_point[0]
								,y1:y1+this.super.anchor_point[1]
								,x2:x2+this.super.anchor_point[0]
								,y2:y2+this.super.anchor_point[1]
								,gx:gx+this.super.anchor_point[0]
								,gy:gy+this.super.anchor_point[1]
								,width:x2-x1
								,height:y2-y1
							};
				},
	/*(36)*/	draw					: function()		{return this.draw__();},
	//-------------------------------------------------------------------------
	point_genus_for_draw:null,
	point_genus:null,			//normalization data	トーラスでいう内円など
	add_point_genus: function(point_set_global) {
		if( !point_set_global ) {
			CanvasObject.shape.error(this
				, "[CanvasObject.shape.paths.add_point_genus]"
				+ " point_set is null");
			return false;
		}else if( !Array.isArray(point_set_global) ) {
			CanvasObject.shape.error(this
				, "[[CanvasObject.shape.paths.add_point_genus]]\n"
				+"point set is array object. coordinate with array"
				+" [[x1,y1[,r]],[x2,y2[,r]],...].\n");
			return false;
		}else if( point_set_global.length < 2) {
			CanvasObject.shape.error(this
				, "[[CanvasObject.shape.paths.add_point_genus]]\n"
				+"A point is only "+point_set_global.length+".\n"
				+"The number of points is necessary more than 2.");
			return false;
		}else {
			for(var	idx=0;idx<point_set_global.length;idx++ ) {
				if( point_set_global[idx].length < 2) {
					CanvasObject.shape.error(this
						, "[[CanvasObject.shape.paths.add_point_genus]]\n"
						+"point_set is ("+idx+"):[x,y[,r]] ");
					return false;
				}
			}
		}
		//Raw data
		var	point_set_local = CanvasObject.points_copy(point_set_global, null);
		if( !this.point_genus ) {
			this.point_genus = [];
		}
		this.point_genus.push(CanvasObject.shape.point_re_normalization(
			point_set_local, [0,0], this.getAnchorPoint()));

		var	point_set_for_draw_local = new Array(point_set_local.length);
		for(var	idx=0;idx<point_set_local.length;idx++) {
			point_set_for_draw_local[idx] = [].concat(point_set_local[idx]);
		}
		if( !this.point_genus_for_draw ) {
			this.point_genus_for_draw = [];
		}
		this.point_genus_for_draw.push(point_set_for_draw_local);
	},
	//-------------------------------------------------------------------------
	draw_extend_function:null,
	draw_extend_parameter:null,
				private_draw_extend		: function(f,p)		{
						this.draw_extend_function = f;
						this.draw_extend_parameter = p;
						return this;
				},
	draw__: function() {

		if( this.super.bind_point_link_gloval ) {
			//bind先の変換をanchorPointに反映する
			this.setTranslate(this.super.bind_point_link_gloval);
		}

		if( this.point_genus_for_draw.length == 0 ) return;

		var	ctx = this.super.getContext();

		for(var	efct=0,loop=this.effectLoop();efct<loop;efct++,ctx.restore()) {
			ctx.save();
			this.effectDo(efct);

			//移動 (0,0)から書き始めるので、アンカーポイントに加えて
			//最初の点分も移動する
			ctx.translate(this.super.anchor_point[0],this.super.anchor_point[1]);

			if( CanvasObject.shape.PATHS_ROTATION_MATRIX_USE ) {
			//回転行列を使わず回転
				if( this.super.rotationAngle%360 != 0 ) {
					//回転	angle→radian (度数÷180×π)
					ctx.rotate(this.super.rotationAngle/180*Math.PI);
				}
				if(	this.super.scaleMagnification_x != 1.0 ||
					this.super.scaleMagnification_y != 1.0 ) {
					ctx.scale(this.super.scaleMagnification_x
							,this.super.scaleMagnification_y);	//縮尺
				}
			}

			if( this.super.globalCompositeOperation ) {
				ctx.globalCompositeOperation
					= this.super.globalCompositeOperation;
			}

			if( this.super.ptn_image.length > 0 ) {
			//【図形の背景パターン】
				var	img = new Image();
				img.src = this.super.ptn_image;
				img.onload = function() {
					ctx.fillStyle = ctx.createPattern(img, this.super.repetition);
				}
				img.addEventListener("load", function() {
					ctx.fillStyle
						= ctx.createPattern(img, this.super.repetition);}, false);
	//			for(var	idx=0;idx<100000;idx++) if(img.complete) break;	//load wait
				ctx.fillStyle = ctx.createPattern(img, this.super.repetition);		//★★★ここで初回エラー。
			}else if( ( Array.isArray(this.super.fill_color) &&
				this.super.fill_color[3] != 0.0) ||
					  (!Array.isArray(this.super.fill_color) &&
					  	this.super.fill_color ) ) {
			//【図形の塗りつぶし】
				var	rgb = CanvasObject.rgba_style(this.super.fill_color);
				ctx.fillStyle = CanvasObject.rgba_style(this.super.fill_color);
			}
			if(	( Array.isArray(this.super.stroke_color) &&
				this.super.stroke_color[3] != 0.0)	||
				(!Array.isArray(this.super.stroke_color) &&
					this.super.stroke_color ) ) {
			//【図形の枠】
				ctx.strokeStyle = CanvasObject.rgba_style(this.super.stroke_color);
	/*★*/		ctx.lineWidth=this.super.line_width;
				ctx.lineCap=this.super.line_cap;
				ctx.lineJoin=this.super.line_join;
				ctx.miterLimit=this.super.miter_limit;
			}

			if( this.super.shadow_offsetX != 0 ||
				this.super.shadow_offsetY != 0 ||
				this.super.shadow_blur != 0    ) {
			//【図形の影】
				ctx.shadowColor = CanvasObject.rgba_style(this.super.shadow_color);
				ctx.shadowOffsetX = this.super.shadow_offsetX;
				ctx.shadowOffsetY = this.super.shadow_offsetY;
				ctx.shadowBlur = this.super.shadow_blur;
			}

			ctx.beginPath();
			for(var	gns=0;gns<this.point_genus_for_draw.length;gns++){

				var	point_set_for_draw_local = this.point_genus_for_draw[gns];

				// 描画の始点算出 (普通は原点)
				if( ( Array.isArray(this.super.stroke_color) &&
						this.super.stroke_color[3] != 0.0) ||
					(!Array.isArray(this.super.stroke_color) &&
						this.super.stroke_color )          ||
					( Array.isArray(this.super.fill_color)   &&
						this.super.fill_color[3] != 0.0)   ||
					(!Array.isArray(this.super.fill_color)   &&
						this.super.fill_color )            ||
					this.super.ptn_image.length > 0 ) {
					var	x0,y0;
					if( point_set_for_draw_local[0].length > 2 ) {
					// 始点に曲率半径が設定されている場合、曲率計算
						var	point0
							= new CanvasObject.shape.paths.private_curve_calc(
							 point_set_for_draw_local[point_set_for_draw_local.length-1][0]
							,point_set_for_draw_local[point_set_for_draw_local.length-1][1]	//A1
							,point_set_for_draw_local[0][0]
							,point_set_for_draw_local[0][1]				//A2
							,point_set_for_draw_local[1][0]
							,point_set_for_draw_local[1][1]				//A3
							,point_set_for_draw_local[0][2]				//A2 radius
						);
						//始点を曲率した分始点を移動
						x0=point0.xx3;y0=point0.yy3;					//初点
					}else{
						x0=point_set_for_draw_local[0][0];
						y0=point_set_for_draw_local[0][1];				//初点
					}
				}

				var	x1,y1,x2,y2;
				ctx.moveTo(x0,y0);
				this.getCanvas().coordinate([x0,y0]
					, this.super.anchor_point);//vertex
				x1=x0;y1=y0;
				for(var	idx=0;idx<point_set_for_draw_local.length;idx++ ) {
					var	radius;
					if(point_set_for_draw_local
						[(idx+1)%point_set_for_draw_local.length].length > 2 ) {
					//次の点に曲率半径が設定されている場合、曲率計算
						var	point
							= new CanvasObject.shape.paths.private_curve_calc(
							 point_set_for_draw_local[(idx  )%point_set_for_draw_local.length][0]
							,point_set_for_draw_local[(idx  )%point_set_for_draw_local.length][1]	//A1
							,point_set_for_draw_local[(idx+1)%point_set_for_draw_local.length][0]
							,point_set_for_draw_local[(idx+1)%point_set_for_draw_local.length][1]	//A2
							,point_set_for_draw_local[(idx+2)%point_set_for_draw_local.length][0]
							,point_set_for_draw_local[(idx+2)%point_set_for_draw_local.length][1]	//A3
							,point_set_for_draw_local[(idx+1)%point_set_for_draw_local.length][2]	//A2 radius
						);
						radius=point.radius;
					}else radius=0;
					if( radius > 0 ) {
						ctx.lineTo(point.xx1,point.yy1);
						this.getCanvas().coordinate([point.xx1,point.yy1]
							, this.super.anchor_point);//vertex
						ctx.quadraticCurveTo(point.xx2,point.yy2
							,point.xx3,point.yy3);
						x1=point.x2;y1=point.y2;
					}else{
					//半径=0の場合は、直線
						if(idx<point_set_for_draw_local.length-1) {
							x2=point_set_for_draw_local[idx+1][0];
							y2=point_set_for_draw_local[idx+1][1];
							ctx.lineTo(x2,y2);
							this.getCanvas().coordinate([x2,y2]
								, this.super.anchor_point);//vertex
							x1=x2;y1=y2;
						}
					}
				}
				//パスを閉じる（最後の座標から開始座標に向けてラインを引く）
				if( this.path_type )	ctx.closePath();
			}

			if( this.super.ptn_image.length > 0 ) {
			//【図形の背景パターン】
				ctx.fill();
			}else if( ( Array.isArray(this.super.fill_color) &&
				this.super.fill_color[3] != 0.0) ||
					  (!Array.isArray(this.super.fill_color) &&
						this.super.fill_color ) ||
				this.super.ptn_image.length > 0 ||
				( this.super.shadow_offsetX != 0 ||
				  this.super.shadow_offsetY != 0 ||
				  this.super.shadow_blur != 0    )
			) {
			//【図形の塗りつぶし】
				ctx.fill();
			}
			if(	( Array.isArray(this.super.stroke_color) &&
				this.super.stroke_color[3] != 0.0)	||
				(!Array.isArray(this.super.stroke_color) &&
					this.super.stroke_color ) ) {
			//【図形の枠】
				try{
				//★ここで「Error "数値が無効です" 」が発生。
				//  原因は上記の ctx.lineWidth
				ctx.stroke();
				}catch(e){alert("453★"+e+"\n["+ctx.lineWidth+"]");}
			}
		}

		if( this.getCanvas().coordinate_disp() ) {
			//anchorPoint
			this.getCanvas().coordinate([0,0],this.super.anchor_point);
			this.getCanvas().x_mark([0,0]);
		}
	},
	//-------------------------------------------------------------------------
	private_RtScCalc		: function()			{
		for(var	gns=0;gns<this.point_genus.length;gns++) {
			CanvasObject.points_copy(this.point_genus[gns]
				, this.point_genus_for_draw[gns]);

			if( CanvasObject.shape.PATHS_ROTATION_MATRIX_USE ) {
				//javascriptの機能を使い、描画時に縮尺(ctx.scale)・
				//回転(ctx.rotate)を行う
			}else{
				//描画時に負荷をかけないように、描画前に座標を算出
				//anchorPointを中心に縮尺した座標算出
				CanvasObject.shape.scale_points(this.point_genus_for_draw[gns]
					, [this.super.scaleMagnification_x
					,this.super.scaleMagnification_y]);
				//anchorPointを中心に回転行列で座標算出
				CanvasObject.shape.rotation_points(
					this.point_genus_for_draw[gns], this.super.rotationAngle);
			}
		}
		this.private_BondingCalc();
	},
	private_BondingCalc		: function()			{
		if( this.super.bind_to_object ) {
			this.super.bind_to_object.private_BondingCalc();
		}
		if( this.bind_points_set_local.length > 0 ) {
			var	bind_points_set_drawWork
			= CanvasObject.points_copy(this.bind_points_set_local, null);
			//anchorPointを中心に縮尺した座標算出
			CanvasObject.shape.scale_points(bind_points_set_drawWork
				, [this.super.scaleMagnification_x
				,this.super.scaleMagnification_y]);
			//anchorPointを中心に回転行列で座標算出
			CanvasObject.shape.rotation_points(bind_points_set_drawWork
				, this.super.rotationAngle);
			for(var	idx=0;
				idx<this.super.bind_points_set_link_global.length;idx++) {
			//計算結果をsystem reference data に戻す
				this.super.bind_points_set_link_global[idx][0]
					= bind_points_set_drawWork[idx][0]
					+ this.super.anchor_point[0];
				this.super.bind_points_set_link_global[idx][1]
					= bind_points_set_drawWork[idx][1]
					+ this.super.anchor_point[1];
			}
		}
	},
	//-------------------------------------------------------------------------
	effectOriginal_getFlg : true,
	effectOriginalAnchorPoint : null,
	effectOriginalFillColor : null,
	effectOriginalStrokeColor : null,
	effectOriginalShadowColor : null,
	effectOriginalShadowOffset : null,
	effectOriginalShadowBlur : null,
	effect_type : null,
	effectBackup		: function(t)	{		this.super.effectBackup			.call(this);	return this;},
	effect				: function(t)	{		this.super.effect				.call(this,t);	return this;},
	effectLoop			: function()	{return	this.super.effectLoop			.call(this);				},
	effectDo			: function(i)	{		this.super.effectDo				.call(this,i);	return this;},
	stereoscopicEffect	: function(i)	{		this.super.stereoscopicEffect	.call(this,i);	return this;},
	neonEffect			: function(i)	{		this.super.neonEffect			.call(this,i);	return this;},
	anaglyphicEffect	: function(i)	{		this.super.anaglyphicEffect		.call(this,i);	return this;},
	vintageRadioEffect	: function(i)	{		this.super.vintageRadioEffect	.call(this,i);	return this;},
	insetEffect			: function(i)	{		this.super.insetEffect			.call(this,i);	return this;},
	shadowEffect		: function(i)	{		this.super.shadowEffect			.call(this,i);	return this;},
	shadow2Effect		: function(i)	{		this.super.shadow2Effect		.call(this,i);	return this;},
	shadow3DEffect		: function(i)	{		this.super.shadow3DEffect		.call(this,i);	return this;},
	//-------------------------------------------------------------------------
	SEQUENCE:[0],
	CLASS_NAME: "CanvasObject.shape.paths"
});
CanvasObject.shape.paths.prototype.toString = function () {
	var	str = this.super + "\n";
	str += "class name ["+this.CLASS_NAME+"]" + "\n";
	str += "vertex ";
	var	loop_cnt=0;
	for(var	gns=0;gns<this.point_genus_for_draw.length;gns++) {
		var	point_set_for_draw_local = this.point_genus_for_draw[gns];
		for(var	idx=0;idx<point_set_for_draw_local.length;idx++ ) {
			if(loop_cnt < 30)	{
				str += "\t"+Array_prototype_toCoordinatesString(CanvasObject.vector.add(
						point_set_for_draw_local[idx],this.super.anchor_point)) + "\n";
			}
			loop_cnt++;
		}
	}
	if( loop_cnt >= 30 ) str += "\t・・・ "+(loop_cnt-30) + "\n";
	var	s = this.getxywh();
		str += "opposite vertices ("+Math.floor(s.x1)+", "+Math.floor(s.y1)
					+")⇔("+Math.floor(s.x2)+", "+Math.floor(s.y2)+")" + "\n";
		str += "            width  "+Math.floor(s.width)
						+"  height "+Math.floor(s.height) + "\n";
	if( this.hasOwnProperty('speed') ) {
		str += "     speed      "+"\t"+Array_prototype_toCoordinatesString(this.speed) + "\n";
	}
	if( this.hasOwnProperty('accelerate') ) {
		for(var	key in this.accelerate ) {
			str += "accelerate "+ key
						+"\t"+Array_prototype_toCoordinatesString(this.accelerate[key]) + "\n";
		}
	}
	if( this.hasOwnProperty('angular_speed') ) {
		str += "\n";
		str += "    axis  |"+"\t" + "speed"+"\t"+"angle" + "\n";
		str += "   -------+--------------------------" + "\n";
		str += "   x-axis |"+"\t"+Math.round(this.angular_speed[0]%360*1000)/1000 + "\t" +Math.round(this.angle_position[0]%360*100)/100 + "\n";
		str += "   y-axis |"+"\t"+Math.round(this.angular_speed[1]%360*1000)/1000 + "\t" +Math.round(this.angle_position[1]%360*100)/100 + "\n";
		str += "   z-axis |"+"\t"+Math.round(this.angular_speed[2]%360*1000)/1000 + "\t" +Math.round(this.angle_position[2]%360*100)/100 + "\n";
	}
	return str;
}

CanvasObject.shape.paths.private_curve_calc = CanvasObject.Class({
	x1:0,y1:0,x2:0,y2:0,x3:0,y3:0,radius:0,
	initialize: function(x1,y1,x2,y2,x3,y3,radius) {
	//-------------------------------------------------------------------------
	//点A1(x1,y1), 点A2(x2,y2), 点A3(x3,y3) と 点A2での曲率半径を入力し、
	//曲率半径の妥当性をチェックして、大きい場合は条件に合う最大の値にする。
	//また、点(xx1,yy1),(xx2,yy2),(xx3,yy3)を算出する。
	//
	//
	//	A1(x1,y1)         (xx1,yy1)    A2(x2,y2)
	//	+--------------------+----------+ =(xx2,yy2)
	//	                     |          |
	//	                     |          |
	//	                     |          |
	//	                     |          |
	//	                     x----------+ (xx3,yy3)
	//	                   center       |
	//	                                |
	//	                                |
	//	                                |
	//	                                |
	//	                                |
	//	                                |
	//	                                |
	//	                                |
	//	                                |
	//	                                +A3(x3,y3)
	//
		this.x1=x1;
		this.y1=y1;
		this.x2=x2;
		this.y2=y2;
		this.x3=x3;
		this.y3=y3;
		this.radius=radius;
		this.calc();
	},
	xx1:0,yy1:0,xx2:0,yy2:0,xx3:0,yy3:0,
	calc: function() {
	//
	//	                     |<-radius->|
	//	|<----------- len_12 ---------->|
	//	+--------------------+----------+------
	//	                     |          | ^  ^
	//	                     |          | |  |
	//	                     |          | |  |radius
	//	                     |          | |  v
	//	                     x----------+ | ---
	//	                   center       | |
	//	                                | |
	//	                                | |
	//	                                | |
	//	                                | |
	//	                                | len_23
	//	                                | |
	//	                                | |
	//	                                | |
	//	                                | v
	//	                                +--
	//
		//A1,A2の長さを算出
		var	len_12x=this.x2-this.x1;
		var	len_12y=this.y2-this.y1;
		var	len_12 =Math.sqrt(Math.pow(len_12x,2) + Math.pow(len_12y,2));

		//A2,A3の長さを算出
		var	len_23x=this.x3-this.x2;
		var	len_23y=this.y3-this.y2;
		var	len_23 =Math.sqrt(Math.pow(len_23x,2) + Math.pow(len_23y,2));

		//曲率半径の妥当性チェック＆不当の場合算出
		// 条件
		//	・A1A2の長さの半分以下
		//	・A2A3の長さの半分以下
		if( this.radius
				> len_12/CanvasObject.shape.PATHS_RADIUS_OF_CURVATURE_MIN)  {
			this.radius
				= len_12/CanvasObject.shape.PATHS_RADIUS_OF_CURVATURE_MIN;
		}
		if( this.radius
				> len_23/CanvasObject.shape.PATHS_RADIUS_OF_CURVATURE_MIN)  {
			this.radius
				= len_23/CanvasObject.shape.PATHS_RADIUS_OF_CURVATURE_MIN;
		}

		//xx,yyの算出
		this.xx1=this.x2-this.radius*(len_12x/len_12);	//x2-rad*cos
		this.yy1=this.y2-this.radius*(len_12y/len_12);	//y2-rad*cos
		this.xx2=this.x2;
		this.yy2=this.y2;
		this.xx3=this.x2+this.radius*(len_23x/len_23);	//x2+rad*cos
		this.yy3=this.y2+this.radius*(len_23y/len_23);	//y2+rad*cos
	},
	CLASS_NAME: "CanvasObject.shape.paths.private_curve_calc"
});
//-------------------------------------------------------------------------
//文字
//-------------------------------------------------------------------------
CanvasObject.shape.text = CanvasObject.Class({
	super:null,
	text_string:"",
	text_arr:null,
	width_fix:0,
	layer_z:0.0,
	initialize: function( canvas, text_string, xy, width_fix, name ) {
		if( !text_string || text_string.length == 0 )	return false;
		this.super = new CanvasObject.shape.private_base(
			  canvas, xy		//anchorPoint
			,(name) ? name : this.CLASS_NAME + "_" + ++this.SEQUENCE[0]
		);
		this.text_string = text_string.toString();
		this.text_arr = this.text_string.split("\n");
		if( isFloat(width_fix) )	this.width_fix = parseInt(width_fix);
		this.setFont(null);
		this.layer_z = canvas.sequenceNextval("CanvasObject_shape_layer");
		this.setStrokeColor([null,null,null,0]);	//文字枠はdefault非表示
		this.bind_points_set_local = [];
		this.super.push(this);
	},
	//-------------------------------------------------------------------------
	/*(01)*/	getCanvas				: function()		{return this.super.getCanvas();},
	/*(02)*/	getCanvasElement		: function()		{return this.super.getCanvasElement();},
	/*(03)*/	getContext				: function()		{return this.super.getContext();},
	/*(04)*/	push					: function(o)		{return this.super.push(o);},
	/*(05)*/	pop						: function(o)		{return this.super.pop(o);},
	/*(06)*/	getName					: function()		{return	this.super.getName();},
	/*(07)*/	setStrokeColor			: function(rgba)	{		this.super.setStrokeColor(rgba);	return this;},
	/*(08)*/	getStrokeColor			: function()		{return	this.super.getStrokeColor();},
	/*(09)*/	setFillColor			: function(rgba)	{		this.super.setFillColor(rgba);		return this;},
	/*(10)*/	getFillColor			: function()		{return	this.super.getFillColor();},
	/*(11)*/	setFillPattern			: function(i,r)		{		this.super.setFillPattern(i,r);		return this;},
	/*(12)*/	setShadowColor			: function(rgba)	{		this.super.setShadowColor(rgba);	return this;},
	/*(12)*/	getShadowColor			: function()		{return this.super.getShadowColor();},
	/*(13)*/	setShadowOffset			: function(x,y)		{		this.super.setShadowOffset(x,y);	return this;},
	/*(13)*/	getShadowOffset			: function()		{return this.super.getShadowOffset();},
	/*(14)*/	setShadowBlur			: function(b)		{		this.super.setShadowBlur(b);		return this;},
	/*(14)*/	getShadowBlur			: function()		{return	this.super.getShadowBlur();},
	/*(15)*/	setCompositeOperation	: function(co)		{		this.super.setCompositeOperation(co);return this;},
	/*(16)*/	setLineWidth			: function(w)		{		this.super.setLineWidth(w);			return this;},
	/*(17)*/	getLineWidth			: function()		{return this.super.getLineWidth();},
	/*(18)*/	setLineCap				: function(c)		{		this.super.setLineCap(c);			return this;},	//non-use
	/*(19)*/	setLineJoin				: function(j)		{		this.super.setLineJoin(j);			return this;},	//non-use
	/*(20)*/	setMiterLimit			: function(m)		{		this.super.setMiterLimit(m);		return this;},	//non-use
	/*(21)*/	setFont					: function(f)		{
					if( f )	this.super.setFont(f);
					//1文字の文字幅を取得 ※半角アルファベットの"A"を代表で利用
					var	text_sz
						= CanvasObject.shape.text_size(this.getContext()
							, "A", this.super.textFont);
					var	ch_num_per_line = 0;
					if( this.width_fix > 0 ) {
						//1行に描画できる半角文字数を算出
						ch_num_per_line = this.width_fix/text_sz.width;
						if( ch_num_per_line < 1 ) ch_num_per_line = 1;
					}
					//1行に描画できる文字数を超える場合、行の分割
					var	text_str_line = [];
					for(var	ln=0;ln<this.text_arr.length;ln++) {
						var	ch;
						var	loop_num = this.text_arr[ln].length;
						var	text_str = "";
						var	text_cnt = 0;
						for(var	idx=0;idx<loop_num;idx++) {
							//1文字取得
							ch = this.text_arr[ln].substring(idx,idx+1);
							if( escape(ch).length >= 6 )	text_cnt+=2;
							else							text_cnt+=1;
							if( 0 < ch_num_per_line && ch_num_per_line
								<= text_cnt) {
								text_str_line.push(text_str);
								text_str="";
								text_cnt = (escape(ch).length >= 6) ? 2 : 1;
							}
							text_str+=ch;
						}
						if(text_str.length > 0) {
							text_str_line.push(text_str);
						}
					}
					this.text_arr = text_str_line;
					return this;
				},
	/*(22)*/	setTextAlign			: function(al)		{		this.super.setTextAlign(al);		return this;},
	/*(23)*/	setTextBaseline			: function(bl)		{		this.super.setTextBaseline(bl);		return this;},
	/*(24)*/	setLayer				: function(z)		{		this.super.setLayer(z);				return this;},
	/*(25)*/	getLayer				: function()		{return	this.super.getLayer();},
	/*(26)*/	setScale				: function(x,y)		{
					this.super.setScale(x,y);
					if( CanvasObject.shape.PATHS_ROTATION_MATRIX_USE ) {
					}else{
						this.private_RtScCalc();
					}
					return this;
				},
	/*(27)*/	getScale				: function()		{return	this.super.getScale();},
	/*(28)*/	setRotate				: function(a)		{
					this.super.setRotate(a);
					if( CanvasObject.shape.PATHS_ROTATION_MATRIX_USE ) {
					}else{
						this.private_RtScCalc();
					}
					return this;
				},
	/*(29)*/	getRotate				: function()		{return	this.super.getRotate();},
	/*(30)*/	setAnchorPoint			: function(xy)		{
					this.super.setAnchorPoint(xy);
					//this.super.anchor_point_nextをset
					//[vertex]
					if(	this.super.anchor_point_next[0]
						!= this.super.anchor_point[0] ||
						this.super.anchor_point_next[1]
						!= this.super.anchor_point[1] ) {
					//anchorPointを回転中心に移動し、相対座標を再算出
						this.setTranslate(this.super.anchor_point_next);
						this.private_RtScCalc();
					}
					return this;
				},
	/*(31)*/	getAnchorPoint			: function()		{return	this.super.getAnchorPoint();},
	/*(32)*/	setTranslate		: function(xy)		{
					this.super.setTranslate(xy);
					this.private_BondingCalc();
					return this;
				},
	bind_points_set_local:null,			//parent: normalization data
	/*(33)*/	private_bind_link		: function(xy, opposite_object, opposite_option)		{
					//raw data
					//save system reference
					this.super.private_bind_link(
						xy, opposite_object, opposite_option);
					var	bind_point_local = [xy[0],xy[1]];
					CanvasObject.shape.point_re_normalization(
						[bind_point_local], [0,0], this.super.anchor_point);
					//値保持.計算元データとする
					this.bind_points_set_local.push(bind_point_local);
					return this;
				},
	/*(34)*/	bind					: function(o, xy, option)	{
					this.super.bind(o, xy, this, option);
					this.setAnchorPoint(this.super.bind_point_link_gloval);
					return this;
				},
	/*(35)*/	getxywh					: function()		{
					// x1:最も左の点 y1:最も上の点
					// x2:最も右の点 y2:最も下の点
					// gx:重心       gy:重心       (anchorPoint座標)
					// text (x,y)(anchorPoint座標)は右下にあるので、 x=x1, y=y2
					var	msg_sz = CanvasObject.shape.message_size(
						this.getContext(), this.text_string
						, this.super.textFont, this.width_fix);
					var	x1 = this.super.anchor_point[0] - msg_sz.width /2;
					var	y1 = this.super.anchor_point[1] - msg_sz.height/2;
					var	x2 = this.super.anchor_point[0] + msg_sz.width /2;
					var	y2 = this.super.anchor_point[1] + msg_sz.height/2;
					return {x1:x1,y1:y1,x2:x2,y2:y2
						,gx:this.super.anchor_point[0]
						,gy:this.super.anchor_point[1]
						,width:x2-x1,height:y2-y1};
				},
	/*(36)*/	draw					: function()		{
					var	ctx = this.super.getContext();
					ctx.save();
					this.draw__();
					ctx.restore();
					this.getCanvas().coordinate(
						this.super.anchor_point,[0,0]);	//anchorPoint
					//x mark anchorPoint
					this.getCanvas().x_mark(this.super.anchor_point);
				},
	//-------------------------------------------------------------------------
	draw__: function() {

		if( this.super.bind_point_link_gloval ) {
			this.setTranslate(this.super.bind_point_link_gloval);
		}

		var	ctx = this.super.getContext();


		for(var	efct=0,loop=this.effectLoop();efct<loop;efct++,ctx.restore()) {
			ctx.save();
			this.effectDo(efct);

			//移動
			ctx.translate(this.super.anchor_point[0],this.super.anchor_point[1]);
			//縮尺
			ctx.scale(this.super.scaleMagnification_x
												,this.super.scaleMagnification_y);
			//回転	angle→radian (度数÷180×π)
			ctx.rotate(this.super.rotationAngle/180*Math.PI);

			ctx.font = this.super.textFont;
			ctx.textAlign = this.super.text_align;
			ctx.textBaseline = this.super.text_baseline;
			ctx.lineWidth=this.super.line_width;

			if( this.super.globalCompositeOperation ) {
				ctx.globalCompositeOperation = this.super.globalCompositeOperation;
			}

			if( this.super.ptn_image.length > 0 ) {
			//【図形の背景パターン】
				var	img = new Image();
				img.src = this.super.ptn_image;
				img.onload = function() {ctx.fillStyle
					= ctx.createPattern(img, this.super.repetition);}
				img.addEventListener("load"
					, function() {
						ctx.fillStyle = ctx.createPattern(img
							, this.super.repetition);
					}, false);
				ctx.fillStyle = ctx.createPattern(img, this.super.repetition);
			}else if( ( Array.isArray(this.super.fill_color) &&
				this.super.fill_color[3] != 0.0) ||
					  (!Array.isArray(this.super.fill_color) &&
					  	this.super.fill_color ) ) {
			//【図形の塗りつぶし】
				ctx.fillStyle = CanvasObject.rgba_style(this.super.fill_color);
			}
			if(	( Array.isArray(this.super.stroke_color) &&
				this.super.stroke_color[3] != 0.0)	||
				(!Array.isArray(this.super.stroke_color) &&
					this.super.stroke_color ) ) {
			//【図形の枠】
				ctx.strokeStyle = CanvasObject.rgba_style(this.super.stroke_color);
			}
			if( this.super.shadow_offsetX != 0 ||
				this.super.shadow_offsetY != 0 ||
				this.super.shadow_blur != 0    ) {
			//【図形の影】
				ctx.shadowColor = CanvasObject.rgba_style(this.super.shadow_color);
				ctx.shadowOffsetX = this.super.shadow_offsetX;
				ctx.shadowOffsetY = this.super.shadow_offsetY;
				ctx.shadowBlur = this.super.shadow_blur;
			}

			//textは右下から書かれる。しかし回転などを考慮して
			//重心を(0,0)として描くので、-幅/2, 高/2 がtextの右下となる
			var	text_sz = CanvasObject.shape.text_size(this.getContext()
				, "*** height ***", this.super.textFont);
			var	s=this.getxywh();
			if( ( Array.isArray(this.super.fill_color) &&
				this.super.fill_color[3] != 0.0) ||
				(!Array.isArray(this.super.fill_color) &&
					this.super.fill_color ) ||
				this.super.ptn_image.length > 0 ||
				( this.super.shadow_offsetX != 0 ||
				  this.super.shadow_offsetY != 0 ||
				  this.super.shadow_blur != 0    )
			) {
				for(var	idx=0;idx<this.text_arr.length;idx++) {
					ctx.fillText(this.text_arr[idx]
						, -s.width/2, -s.height/2+(idx+1)*text_sz.height);
				}
			}
			if(	( Array.isArray(this.super.stroke_color) &&
				this.super.stroke_color[3] != 0.0)	||
				(!Array.isArray(this.super.stroke_color) &&
					this.super.stroke_color ) ) {
				for(var	idx=0;idx<this.text_arr.length;idx++) {
					ctx.strokeText(this.text_arr[idx]
						, -s.width/2, -s.height/2+(idx+1)*text_sz.height);
				}
			}
		}
	},
	//-------------------------------------------------------------------------
	private_RtScCalc		: function()			{
		this.private_BondingCalc();
	},
	private_BondingCalc		: function()			{
		if( this.super.bind_to_object ) {
			this.super.bind_to_object.private_BondingCalc();
		}
		if( this.bind_points_set_local.length > 0 ) {
			var	bind_points_set_drawWork
			= CanvasObject.points_copy(this.bind_points_set_local, null);
			//anchorPointを中心に縮尺した座標算出
			CanvasObject.shape.scale_points(bind_points_set_drawWork
				, [this.super.scaleMagnification_x
				,this.super.scaleMagnification_y]);
			//anchorPointを中心に回転行列で座標算出
			CanvasObject.shape.rotation_points(bind_points_set_drawWork
				, this.super.rotationAngle);
			for(var	idx=0;
				idx<this.super.bind_points_set_link_global.length;idx++) {
			//計算結果をsystem reference data に戻す
				this.super.bind_points_set_link_global[idx][0]
					= bind_points_set_drawWork[idx][0]
					+ this.super.anchor_point[0];
				this.super.bind_points_set_link_global[idx][1]
					= bind_points_set_drawWork[idx][1]
					+ this.super.anchor_point[1];
			}
		}
	},
	//-------------------------------------------------------------------------
	effectOriginal_getFlg : true,
	effectOriginalAnchorPoint : null,
	effectOriginalFillColor : null,
	effectOriginalStrokeColor : null,
	effectOriginalShadowColor : null,
	effectOriginalShadowOffset : null,
	effectOriginalShadowBlur : null,
	effect_type : null,
	effectBackup		: function(t)	{		this.super.effectBackup			.call(this);	return this;},
	effect				: function(t)	{		this.super.effect				.call(this,t);	return this;},
	effectLoop			: function()	{return	this.super.effectLoop			.call(this);				},
	effectDo			: function(i)	{		this.super.effectDo				.call(this,i);	return this;},
	stereoscopicEffect	: function(i)	{		this.super.stereoscopicEffect	.call(this,i);	return this;},
	neonEffect			: function(i)	{		this.super.neonEffect			.call(this,i);	return this;},
	anaglyphicEffect	: function(i)	{		this.super.anaglyphicEffect		.call(this,i);	return this;},
	vintageRadioEffect	: function(i)	{		this.super.vintageRadioEffect	.call(this,i);	return this;},
	insetEffect			: function(i)	{		this.super.insetEffect			.call(this,i);	return this;},
	shadowEffect		: function(i)	{		this.super.shadowEffect			.call(this,i);	return this;},
	shadow2Effect		: function(i)	{		this.super.shadow2Effect		.call(this,i);	return this;},
	shadow3DEffect		: function(i)	{		this.super.shadow3DEffect		.call(this,i);	return this;},
	//-------------------------------------------------------------------------
	SEQUENCE:[0],
	CLASS_NAME: "CanvasObject.shape.text"
});
CanvasObject.shape.text.prototype.toString = function () {
	var	s = this.getxywh();
	var	str  = this.super + "\n";
		str += "class name ["+this.CLASS_NAME+"]" + "\n";
		str += "text-string ["+this.text_string+"]" + "\n";
		str += "opposite vertices ("+Math.floor(s.x1)+", "
			+Math.floor(s.y1)+")⇔("+Math.floor(s.x2)+", "
				+Math.floor(s.y2)+")" + "\n";
		str += "            width  "+Math.floor(s.width)
				+"  height "+Math.floor(s.height);

	if(this.textFont)		str += "\n"+"       font ["+this.textFont+"]";
	if(this.text_align)		str += "\n"+"    horizon ["+this.text_align+"]";
	if(this.text_baseline)	str += "\n"+"   vertical ["+this.text_baseline+"]";
	return	str;
}

//-------------------------------------------------------------------------
//画像
//-------------------------------------------------------------------------
CanvasObject.shape.image = CanvasObject.Class({
	super:null,
	image_file:"",
	dw:0,dh:0,
	layer_z:0.0,
	initialize: function( canvas, image_file, xy, dw, dh, name ) {
		if( !image_file || !image_file.length ) {
			CanvasObject.shape.error(this, "initialize : image_file is null");
			return false;
		}
		this.image_file = image_file;
		this.super = new CanvasObject.shape.private_base(
			  canvas, xy		//anchorPoint
			,(name) ? name : this.CLASS_NAME + "_" + ++this.SEQUENCE[0]
		);
		if( isFloat(dw) ) this.dw = parseFloat(dw);
		if( isFloat(dh) ) this.dh = parseFloat(dh);
		if( this.dw == 0 || this.dh == 0 ) {
			var	image_sz = CanvasObject.shape.image_size(this.image_file);
			if(this.dw == 0)	this.dw = image_sz.width;
			if(this.dh == 0)	this.dh = image_sz.height;
		}
		this.layer_z = canvas.sequenceNextval("CanvasObject_shape_layer");
		this.bind_points_set_local = [];
		this.super.push(this);
		//事前ロード
		var	img = new Image();
		img.src = this.image_file;
	},
	//-------------------------------------------------------------------------
	/*(01)*/	getCanvas				: function()		{return this.super.getCanvas();},
	/*(02)*/	getCanvasElement		: function()		{return this.super.getCanvasElement();},
	/*(03)*/	getContext				: function()		{return this.super.getContext();},
	/*(04)*/	push					: function(o)		{return this.super.push(o);},
	/*(05)*/	pop						: function(o)		{return this.super.pop(o);},
	/*(06)*/	getName					: function()		{return	this.super.getName();},
	/*(07)*/	setStrokeColor			: function(rgba)	{		this.super.setStrokeColor(rgba);	return this;},
	/*(08)*/	getStrokeColor			: function()		{return	this.super.getStrokeColor();},
	/*(09)*/	setFillColor			: function(rgba)	{		this.super.setFillColor(rgba);		return this;},
	/*(10)*/	getFillColor			: function()		{return	this.super.getFillColor();},
	/*(11)*/	setFillPattern			: function(i,r)		{		this.super.setFillPattern(i,r);		return this;},
	/*(12)*/	setShadowColor			: function(rgba)	{		this.super.setShadowColor(rgba);	return this;},
	/*(12)*/	getShadowColor			: function()		{return this.super.getShadowColor();},
	/*(13)*/	setShadowOffset			: function(x,y)		{		this.super.setShadowOffset(x,y);	return this;},
	/*(13)*/	getShadowOffset			: function()		{return this.super.getShadowOffset();},
	/*(14)*/	setShadowBlur			: function(b)		{		this.super.setShadowBlur(b);		return this;},
	/*(14)*/	getShadowBlur			: function()		{return	this.super.getShadowBlur();},
	/*(15)*/	setCompositeOperation	: function(co)		{		this.super.setCompositeOperation(co);return this;},
	/*(16)*/	setLineWidth			: function(w)		{		this.super.setLineWidth(w);			return this;},	//non-use
	/*(17)*/	getLineWidth			: function()		{return this.super.getLineWidth();},
	/*(18)*/	setLineCap				: function(c)		{		this.super.setLineCap(c);			return this;},	//non-use
	/*(19)*/	setLineJoin				: function(j)		{		this.super.setLineJoin(j);			return this;},	//non-use
	/*(20)*/	setMiterLimit			: function(m)		{		this.super.setMiterLimit(m);		return this;},	//non-use
	/*(21)*/	setFont					: function(f)		{		this.super.setFont(f);				return this;},	//non-use
	/*(22)*/	setTextAlign			: function(al)		{		this.super.setTextAlign(al);		return this;},	//non-use
	/*(23)*/	setTextBaseline			: function(bl)		{		this.super.setTextBaseline(bl);		return this;},	//non-use
	/*(24)*/	setLayer				: function(z)		{		this.super.setLayer(z);				return this;},
	/*(25)*/	getLayer				: function()		{return	this.super.getLayer();},
	/*(26)*/	setScale				: function(x,y)		{
					this.super.setScale(x,y);
					if( CanvasObject.shape.PATHS_ROTATION_MATRIX_USE ) {
					}else{
						this.private_RtScCalc();
					}
					return this;
				},
	/*(27)*/	getScale				: function()		{return	this.super.getScale();},
	/*(28)*/	setRotate				: function(a)		{
					this.super.setRotate(a);
					if( CanvasObject.shape.PATHS_ROTATION_MATRIX_USE ) {
					}else{
						this.private_RtScCalc();
					}
					return this;
				},
	/*(29)*/	getRotate				: function()		{return	this.super.getRotate();},
	/*(30)*/	setAnchorPoint			: function(xy)		{
					this.super.setAnchorPoint(xy);
					//this.super.anchor_point_nextをset
					//[vertex]
					if(	this.super.anchor_point_next[0]
							!= this.super.anchor_point[0] ||
						this.super.anchor_point_next[1]
							!= this.super.anchor_point[1] ) {
						this.setTranslate(this.super.anchor_point_next);
						this.private_RtScCalc();
					}
					return this;
				},
	/*(31)*/	getAnchorPoint			: function()		{return	this.super.getAnchorPoint();},
	/*(32)*/	setTranslate		: function(xy)		{
					this.super.setTranslate(xy);
					this.private_BondingCalc();
					return this;
				},
	bind_points_set_local:null,			//parent: normalization data
	/*(33)*/	private_bind_link		: function(xy, opposite_object, opposite_option) {
					//raw data
					//save system reference
					this.super.private_bind_link(xy
						, opposite_object, opposite_option);
					var	bind_point_local = [xy[0],xy[1]];
					CanvasObject.shape.point_re_normalization(
						[bind_point_local], [0,0], this.super.anchor_point);
					//値保持.計算元データとする
					this.bind_points_set_local.push(bind_point_local);
					return this;
				},
	/*(34)*/	bind					: function(o, xy, option)			{
					this.super.bind(o, xy, this, option);
					this.setAnchorPoint(this.super.bind_point_link_gloval);
					return this;
				},
	/*(35)*/	getxywh					: function()		{
					// x1:最も左の点 y1:最も上の点
					// x2:最も右の点 y2:最も下の点
					// gx:重心       gy:重心       (anchorPoint座標)
					if( this.dw == 0 || this.dh == 0 ) {
						var	image_sz
						= CanvasObject.shape.image_size(this.image_file);
						if(this.dw == 0)	this.dw = image_sz.width;
						if(this.dh == 0)	this.dh = image_sz.height;
					}
					var	x1 = this.super.anchor_point[0] - this.dw/2;
					var	y1 = this.super.anchor_point[1] - this.dh/2;
					var	x2 = this.super.anchor_point[0] + this.dw/2;
					var	y2 = this.super.anchor_point[1] + this.dh/2;
					return {x1:x1,y1:y1,x2:x2,y2:y2
						,gx:this.super.anchor_point[0]
						,gy:this.super.anchor_point[1]
						,width:this.dw,height:this.dh};
				},
	/*(36)*/	draw					: function()		{
					if( this.image_file.length > 0 ) {
						var	ctx = this.super.getContext();
						ctx.save();
						this.draw__();
						ctx.restore();
						this.getCanvas().coordinate(
							this.super.anchor_point,[0,0]);	//anchorPoint
						this.getCanvas().x_mark(
							this.super.anchor_point);	//x mark anchorPoint
					}else{
						CanvasObject.shape.error(this
							, "draw : image_file is null");
					}
				},
	//-------------------------------------------------------------------------
	draw__: function() {
		var	img = new Image();
		img.src = this.image_file;

		if( this.super.bind_point_link_gloval ) {
			this.setTranslate(this.super.bind_point_link_gloval);
		}

		var	ctx = this.super.getContext();

		//image file が無い
		var	s=this.getxywh();
		if(s.width == 0 || s.height == 0) return false;

		//移動
		ctx.translate(this.super.anchor_point[0],this.super.anchor_point[1]);
		//縮尺
		ctx.scale(this.super.scaleMagnification_x
			,this.super.scaleMagnification_y);
		//回転	angle→radian (度数÷180×π)
		ctx.rotate(this.super.rotationAngle/180*Math.PI);

		if( this.super.globalCompositeOperation ) {
			ctx.globalCompositeOperation = this.super.globalCompositeOperation;
		}

		if( this.dw == 0 || this.dh == 0 ) {
			for(var	idx=0;idx<100000;idx++) if(img.complete) break;	//load wait
			ctx.drawImage(img, -s.width/2, -s.height/2 );
		}else{
			for(var	idx=0;idx<100000;idx++) if(img.complete) break;	//load wait
			ctx.drawImage(img, -s.width/2, -s.height/2, this.dw, this.dh );
		}
	},
	//-------------------------------------------------------------------------
	private_RtScCalc		: function()			{
		this.private_BondingCalc();
	},
	private_BondingCalc		: function()			{
		if( this.super.bind_to_object ) {
			this.super.bind_to_object.private_BondingCalc();
		}
		if( this.bind_points_set_local.length > 0 ) {
			var	bind_points_set_drawWork
			= CanvasObject.points_copy(this.bind_points_set_local, null);
			//anchorPointを中心に縮尺した座標算出
			CanvasObject.shape.scale_points(bind_points_set_drawWork
				, [this.super.scaleMagnification_x
				,this.super.scaleMagnification_y]);
			//anchorPointを中心に回転行列で座標算出
			CanvasObject.shape.rotation_points(bind_points_set_drawWork
				, this.super.rotationAngle);
			for(var	idx=0;
				idx<this.super.bind_points_set_link_global.length;idx++) {
			//計算結果をsystem reference data に戻す
				this.super.bind_points_set_link_global[idx][0]
					= bind_points_set_drawWork[idx][0]
					+ this.super.anchor_point[0];
				this.super.bind_points_set_link_global[idx][1]
					= bind_points_set_drawWork[idx][1]
					+ this.super.anchor_point[1];
			}
		}
	},
	//-------------------------------------------------------------------------
	SEQUENCE:[0],
	CLASS_NAME: "CanvasObject.shape.image"
});
CanvasObject.shape.image.prototype.toString = function () {
	var	s = this.getxywh();
	var	str  = this.super + "\n";
		str += "class name ["+this.CLASS_NAME+"]" + "\n";
		str += "image file ["+this.image_file+"]" + "\n";
		str += "opposite vertices ("+Math.floor(s.x1)
								+", "+Math.floor(s.y1)
							+")⇔("+Math.floor(s.x2)+", "
				+Math.floor(s.y2)+")" + "\n";
		str += "            width  "+Math.floor(s.width)
						+"  height "+Math.floor(s.height);
	return	str;
}

//-------------------------------------------------------------------------
//アニメ
//-------------------------------------------------------------------------
CanvasObject.anime = {};
CanvasObject.anime.render = CanvasObject.Class({
	CanvasObject_canvas:null,
	intervalTimer:0,
	intervalTimerId:null,
	clearTimeout:0,
	timeoutId:null,
	user_data:null,
	initialize: function( canvas, intervalTimer, clearTimeout
		, user_func, user_data ) {
		this.CanvasObject_canvas = canvas;
		this.CanvasObject_canvas.refresh();
		this.render_func_arr = [];
		this.add_render_func( null, user_func, user_data );
		if( isInt(intervalTimer) ) {
			this.intervalTimer = parseInt(intervalTimer);
			if( this.intervalTimer < 0 ) this.intervalTimer = 0;
		}
		if( this.intervalTimer > 0 ) {
			if( isInt(clearTimeout) ) {
				this.clearTimeout = parseInt(clearTimeout);
				if( this.clearTimeout < 0 ) this.clearTimeout = 0;
			}
			if ( this.clearTimeout > 0 ) {
				this.timeoutId
					= setTimeout(this.stop, this.clearTimeout, this);
			}
			this.intervalTimerId
				= setTimeout(this.render, this.intervalTimer, this);
		}
	},
	render_func_arr :null,
	add_render_func: function( object, user_func, user_data ) {
		if( object ) {
			if( !object.hasOwnProperty('speed') ) {
				//object に speed に関する property 追加
				object.speed = [0.0, 0.0];
				object.setSpeed = function(xy) {
					if( isFloat(xy[0]) ) object.speed[0] = parseFloat(xy[0]);
					if( isFloat(xy[1]) ) object.speed[1] = parseFloat(xy[1]);
					return object;
				};
				object.getSpeed = function(idx) {
					if( idx == 0 || idx == 1 )	return object.speed[idx];
					else						return object.speed;
				};
			}
			if( !object.hasOwnProperty('angular_speed') ) {
				//object に angular_speed に関する property 追加

				//角速度
				object.angular_speed = [0.0, 0.0, 0.0];
				object.setAngularSpeed = function(xyz) {
					if( isFloat(xyz[0]) ) object.angular_speed[0] = parseFloat(xyz[0]);
					if( isFloat(xyz[1]) ) object.angular_speed[1] = parseFloat(xyz[1]);
					if( isFloat(xyz[2]) ) object.angular_speed[2] = parseFloat(xyz[2]);
					//x,yの角が設定されいる場合、一番小さい角を0にして回転を消す。
					var	min=0;
					if( Math.abs(object.angular_speed[0]) < Math.abs(object.angular_speed[1]) ) {
						object.angular_speed[0] = 0;
					}else{
						object.angular_speed[1] = 0;
					}
					return object;
				};
				object.getAngularSpeed = function(idx) {
					if( idx == 0 || idx == 1 || idx == 2 )	return object.angular_speed[idx];
					else									return object.angular_speed;
				};
				//角度
				object.angle_position = [0.0, 0.0, 0.0];
				object.setAngularPosition = function(xyz) {
					if( isFloat(xyz[0]) ) object.angle_position[0] = parseFloat(xyz[0]);
					if( isFloat(xyz[1]) ) object.angle_position[1] = parseFloat(xyz[1]);
					if( isFloat(xyz[2]) ) object.angle_position[2] = parseFloat(xyz[2]);
					return object;
				};
				object.getAngularPosition = function(idx) {
					if( idx == 0 || idx == 1 || idx == 2 )	return object.angle_position[idx];
					else									return object.angle_position;
				};
			}
			if( !object.hasOwnProperty('accelerate') ) {
				//object に accelerate に関する property 追加
				object.accelerate = new Object();
				object.setAccelerate = function(item, xy) {
					if( !object.accelerate.hasOwnProperty(item) ) {
						object.accelerate[item] = [0.0,0.0];
					}
					if( isFloat(xy[0]) ) {
						object.accelerate[item][0] = parseFloat(xy[0]);
					}
					if( isFloat(xy[1]) ) {
						object.accelerate[item][1] = parseFloat(xy[1]);
					}
					return object;
				};
				object.getAccelerate = function(item,idx) {
					if( this.accelerate.hasOwnProperty(item) ) {
						if( idx == 0 || idx == 1 ) {
							return object.accelerate[item][idx];
						}else{
							return object.accelerate[item];
						}
					}else	return [0.0,0.0];
				};
			}
		}
		if( user_func ) {
			var	idx;
			for(idx=0;idx<this.render_func_arr.length;idx++) {
				if( this.render_func_arr[idx].object    === object &&
					this.render_func_arr[idx].user_func === user_func) {
				//既に登録済み
					break;
				}
			}
			//二重登録はしない
			if( idx >= this.render_func_arr.length ) {
				this.render_func_arr.push(
					{object:object, user_func:user_func, user_data:user_data});
			}
		}
		return this;
	},
	sub_render_func: function( object, user_func ) {
		for(var	idx=0;idx<this.render_func_arr.length;idx++) {
			if( this.render_func_arr[idx].object    === object &&
				this.render_func_arr[idx].user_func === user_func) {
				this.render_func_arr = this.render_func_arr.slice(0, idx);
				if( idx < this.render_func_arr.length - 1) {
					this.render_func_arr = this.render_func_arr.concat(
						this.render_func_arr.slice(
							idx+1, this.render_func_arr.length-idx));
				}
			}
		}
		return this;
	},
	//-------------------------------------------------------------------------
	//□ Anime Effect
	//重力が働く効果
	//
	//    *
	//    *
	//
	//    *
	//
	//
	//    *
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		anime.sub_render_func( obj, anime.gravityEffect );
	//
	//-------------------------------------------------------------------------
	gravityEffect : function( anime, object, coefficient ) {
		if( !object )	return;
		if( !coefficient ) coefficient = 0.1;
		if( coefficient == 0.0 )	return;
		var	gravity = object.getAccelerate('gravity');
		if( gravity[1] == 0 ) {
			object.setAccelerate('gravity', [0, coefficient]);
		}
		object.setSpeed(CanvasObject.vector.add(
			  object.getSpeed(), object.getAccelerate('gravity')));
		return this;
	},
	//-------------------------------------------------------------------------
	//□ Anime Effect
	//空気抵抗による減速効果
	//
	//     ____     __o   __o
	//   ____      -\<,  -\<,
	//  ............0/ 0..0/ 0
	//
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		anime.sub_render_func( obj, anime.airResistanceEffect );
	//
	//-------------------------------------------------------------------------
	airResistanceEffect : function( anime, object, coefficient ) {
		if( !object )	return;
		if( !coefficient ) coefficient = 0.0;
		object.setSpeed(CanvasObject.vector.scale(coefficient, object.getSpeed()));
		var	ang_spd = object.getAngularSpeed();
		object.setAngularSpeed(
			[coefficient*ang_spd[0]
			,coefficient*ang_spd[1]
			,coefficient*ang_spd[2]]);
	},
	//-------------------------------------------------------------------------
	//□ Anime Effect
	//	ランダムウォーク による速度変化
	//	ブラウン運動のような擾乱 :	速度が 0.1 より小さくなったら
	//								乱数で速度を変化させる
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		anime.sub_render_func( obj, anime.randomWalkEffect );
	//
	//-------------------------------------------------------------------------
	randomWalkEffect : function( anime, object, speedLowerLimit, coefficient ){
		if( !object )	return;
		if( !speedLowerLimit ) speedLowerLimit = 0.1;
		if( !coefficient ) coefficient = 3.0;
		if( Math.abs(object.getSpeed(0)) < speedLowerLimit ) {
			object.setSpeed(
				[(Math.random() * coefficient) * object.getSpeed(0), null] );
		}
		if( Math.abs(object.getSpeed(1)) < speedLowerLimit ) {
			object.setSpeed(
				[null, (Math.random() * coefficient) * object.getSpeed(1)] );
		}
		var	ang_spd = object.getAngularSpeed();
		if( ang_spd[0] || ang_spd[1] || ang_spd[2] ) {
			if( Math.abs(ang_spd[0]) < speedLowerLimit ) {
				object.setAngularSpeed(
					[ (Math.random() * coefficient) * ang_spd[0], null, null ] );
			}
			if( Math.abs(ang_spd[1]) < speedLowerLimit ) {
				object.setAngularSpeed(
					[ null, (Math.random() * coefficient) * ang_spd[1], null] );
			}
			if( Math.abs(ang_spd[2]) < speedLowerLimit ) {
				object.setAngularSpeed(
					[ null, null, (Math.random() * coefficient) * ang_spd[2]] );
			}
		}
		return this;
	},
	//-------------------------------------------------------------------------
	//□ Anime Effect   [## setTranslate ##]
	//	地面や壁面摩擦による減速効果
	//
	//	.   .  . ...o
	//
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		anime.sub_render_func( obj, anime.rubbingFrictionEffect );
	//
	//-------------------------------------------------------------------------
	rubbingFrictionEffect : function( anime, object, coefficient ) {
		//
		if( !object )	return;
		if( !coefficient ) coefficient = 0.0;
		anime.normalMotionEffect( anime, object );
		var	element = object.getCanvasElement();
		var	ss = object.getxywh();
		// 移動先で壁に衝突した場合、speed を逆転
		var	speed_y = object.getSpeed(1);
		if( ss.x1 <= 0 ){
			object.setSpeed([null, coefficient*speed_y]);
			var	ang_spd = object.getAngularSpeed();
			object.setAngularSpeed(
				[coefficient*ang_spd[0]
				,coefficient*ang_spd[1]
				,coefficient*ang_spd[2]]);
		}
		if( ss.x2 >= element.width ){
			object.setSpeed([null, coefficient*speed_y]);
			var	ang_spd = object.getAngularSpeed();
			object.setAngularSpeed(
				[coefficient*ang_spd[0]
				,coefficient*ang_spd[1]
				,coefficient*ang_spd[2]]);
		}
		var	speed_x = object.getSpeed(0);
		if( ss.y1 <= 0 ){
			object.setSpeed([coefficient*speed_x, null]);
			var	ang_spd = object.getAngularSpeed();
			object.setAngularSpeed(
				[coefficient*ang_spd[0]
				,coefficient*ang_spd[1]
				,coefficient*ang_spd[2]]);
		}
		if( ss.y2 >= element.height ){
			object.setSpeed([coefficient*speed_x, null]);
			var	ang_spd = object.getAngularSpeed();
			object.setAngularSpeed(
				[coefficient*ang_spd[0]
				,coefficient*ang_spd[1]
				,coefficient*ang_spd[2]]);
		}
		return this;
	},
	//-------------------------------------------------------------------------
	//□ Anime Effect   [## setTranslate ##]
	//	地面への衝突で反射する効果 (下のみ壁に相当)
	//
	//  .
	//    .
	//     .    .  .
	//      . .      .
	//       .        ..
	//
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		anime.sub_render_func( obj, anime.groundMotionEffect );
	//
	//-------------------------------------------------------------------------
	groundMotionEffect : function( anime, object, coefficient ) {
		if( !object )	return;
		if( !coefficient ) coefficient = 1.0;
		anime.normalMotionEffect( anime, object );
		var	element = object.getCanvasElement();
		var	ss = object.getxywh();
		// 移動先で地面に衝突した場合、speed を逆転
		var	speed_y = object.getSpeed(1);
		if( ss.y2 > element.height ){
			if(speed_y > 0 )	object.setSpeed([null,-1*coefficient*speed_y]);
			object.setTranslate([null, element.height-(ss.y2-ss.gy)]);
			object.setAngularSpeed([null,null,-object.getAngularSpeed(2)]);
		}
		return this;
	},
	//-------------------------------------------------------------------------
	//□ Anime Effect   [## setTranslate ##]
	//	壁への衝突で反射する効果 (上下左右の壁)
	//
	//  |       .
	//  |    . 
	//  |  . 
	//  |. 
	//  |  . 
	//  |     .
	//  |        .
	//  |
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		anime.sub_render_func( obj, anime.wallMotionEffect );
	//
	//-------------------------------------------------------------------------
	wallMotionEffect : function( anime, object, coefficient ) {
		//
		if( !object )	return;
		if( !coefficient ) coefficient = 1.0;
		anime.normalMotionEffect( anime, object );
		var	element = object.getCanvasElement();
		var	ss = object.getxywh();
		// 移動先で壁に衝突した場合、speed を逆転
		var	speed_x = object.getSpeed(0);
		if( ss.x1 < 0 ){
			if(speed_x < 0 ) object.setSpeed([-1*coefficient*speed_x, null]);
			object.setTranslate([-(ss.x1-ss.gx), null]);
			object.setAngularSpeed([null,null,-object.getAngularSpeed(2)]);
		}
		if( ss.x2 > element.width ){
			if(speed_x > 0 ) object.setSpeed([-1*coefficient*speed_x, null]);
			object.setTranslate([element.width-(ss.x2-ss.gx), null]);
			object.setAngularSpeed([null,null,-object.getAngularSpeed(2)]);
		}
		var	speed_y = object.getSpeed(1);
		if( ss.y1 < 0 ){
			if(speed_y < 0 ) object.setSpeed([null, -1*coefficient*speed_y]);
			object.setTranslate([null, -(ss.y1-ss.gy)]);
			object.setAngularSpeed([null,null,-object.getAngularSpeed(2)]);
		}
		if( ss.y2 > element.height ){
			if(speed_y > 0 ) object.setSpeed([null, -1*coefficient*speed_y]);
			object.setTranslate([null, element.height-(ss.y2-ss.gy)]);
			object.setAngularSpeed([null,null,-object.getAngularSpeed(2)]);
		}
		return this;
	},
	//-------------------------------------------------------------------------
	//□ Anime Effect   [## setTranslate ##]
	//	 speed に従った描画
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		anime.sub_render_func( obj, anime.normalMotionEffect );
	//
	//-------------------------------------------------------------------------
	normalMotionEffect : function( anime, object ) {
		// speed に従った描画
		if( !object )	return;
		//speedで移動
		object.setTranslate(CanvasObject.vector.add(
					object.getAnchorPoint(), object.getSpeed()));
		//speedで回転
		var	ang_spd = object.getAngularSpeed();
		var	ang_pos = object.getAngularPosition();
		if( ang_spd[0] || ang_spd[1] ) {
			var	sc = object.getScale();
			object.setScale(Math.cos(ang_pos[0]),Math.cos(ang_pos[1]));
			object.setAngularPosition([ang_pos[0]+ang_spd[0],ang_pos[1]+ang_spd[1],null]);
		}
		if( ang_spd[2] ) {
			object.setRotate(ang_pos[2]);
			object.setAngularPosition([null,null,ang_pos[2]+ang_spd[2]]);
		}
		return this;
	},
	render: function(this_) {
		for(var	idx=0;idx<this_.render_func_arr.length;idx++) {
			this_.render_func_arr[idx].user_func( this_
				, this_.render_func_arr[idx].object
				, this_.render_func_arr[idx].user_data );
		}
		this_.CanvasObject_canvas.refresh();
		this_.intervalTimerId
			= setTimeout(this_.render, this_.intervalTimer, this_);
	},
	stop: function(this_) {
		clearInterval(this_.intervalTimerId);
	}
});

//-------------------------------------------------------------------------
//イベント
//-------------------------------------------------------------------------
CanvasObject.event = {
	mouseCoords : function (event,element) {
		var	offsetLeft = 0, offsetTop = 0;
		while(element) {
			offsetLeft += element.offsetLeft >> 0;
			offsetTop += element.offsetTop >> 0;
			element = element.parentNode;
		}
		offsetLeft -= document.documentElement.scrollLeft;
		offsetTop -= document.documentElement.scrollTop;
		return [event.clientX - offsetLeft, event.clientY - offsetTop];
	},
	isPointInPolygon : function ( xy, object) {
		// xy座標がobjectの内部にあるかを判定する
		if( !object.hasOwnProperty('point_genus_for_draw') )	return false;
		var	cn=0;
		for(var	gns=0;gns<object.point_genus_for_draw.length;gns++) {
			cn += CanvasObject.creat_shape.crossing_number(
				[xy[0]-object.super.anchor_point[0]
				,xy[1]-object.super.anchor_point[1]]
				, object.point_genus_for_draw[gns]);
//			wn += CanvasObject.creat_shape.winding_number(
//					xy, object.point_genus_for_draw[gns]);
		}
		return (cn!=0 && cn%2) ? true : false;
//		return (wn==0) ? true : false;
	},
	event_arr:[],
	addEventListener : function ( eventType, object
		, user_func, user_data){
		object.getCanvasElement().addEventListener(eventType
			,CanvasObject.event.listener,false);
		return CanvasObject.event.event_arr.push({
			  type:eventType, obj:object
			, user_func:user_func, user_data:user_data});
	},
	listener : function (event){
		for(var	idx=0;idx<CanvasObject.event.event_arr.length;idx++) {
			var	ev = CanvasObject.event.event_arr[idx];
			if( ev.type == event.type ) {
				if(ev.user_func) {
					ev.user_func( event, ev.obj, ev.user_data);
				}
			}
		}
	},
	now : function(S) {return (new Date().getTime())/((S) ? S : 1);},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	click		:	オブジェクトをマウスでクリックすると
	//					・FillColorでStrokColorを濃く描画
	//					・枠線を太く描画
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		CanvasObject.event.mouseClickLighting( anime, obj );
	//
	//-------------------------------------------------------------------------
	mouseClickLighting : function ( anime, object ){
		if( !anime )	return;
		function data(anime, strokeColor, lineWidth) {
			this.anime			= anime	;
			this.lineStrokeColor= strokeColor;
			this.lineWidth		= lineWidth;
		};
		var	user_data = new data(anime
			, object.getStrokeColor()
			, object.getLineWidth() );
		var	line_change = function( object, user_data, click) {
			var	fillColor = object.getFillColor();
			if( Array.isArray(fillColor)) {
				object.setStrokeColor([
					 parseInt(fillColor[0]+(255-fillColor[0])*0.5)
					,parseInt(fillColor[1]+(255-fillColor[1])*0.5)
					,parseInt(fillColor[2]+(255-fillColor[2])*0.5)
					,1]);
			}else{
				object.setStrokeColor(fillColor);
				object.setStrokeColor([null,null,null,1]);
			}
			var	ss = object.getxywh();
			object.setLineWidth(Math.min(ss.width,ss.height)*0.05);
		};
		var	line_return = function( object, user_data ) {
			object.setStrokeColor( user_data.lineStrokeColor );
			object.setLineWidth  ( user_data.lineWidth );
		}
		var	mouseClick = function ( event, object, user_data){
			var	coords
			= CanvasObject.event.mouseCoords(event, object.getCanvasElement());
			var	click = CanvasObject.event.isPointInPolygon( coords, object );
			if( !click )line_return( object, user_data );
			else		line_change( object, user_data );
		};
		this.addEventListener( 'click', object, mouseClick, user_data);
		return this;
	},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	mousewheel	:	マウスをオブジェクトにあててマウスホイールをまわすと
	//					object が拡大縮小
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		CanvasObject.event.mouseScale( anime, obj );
	//
	//-------------------------------------------------------------------------
	mouseScale : function ( anime, object ){
		if( !anime )	return;
		function data(anime) {
			this.anime			= anime	;
			this.scale			= [1,1]	;
		};
		var	user_data = new data(anime);
		var	mouseWheel = function ( event, object, user_data){
			var	coords
			= CanvasObject.event.mouseCoords(event, object.getCanvasElement());
			var	click = CanvasObject.event.isPointInPolygon( coords, object );
			if( !click ) return;

			var	delta = event.deltaY ? -(event.deltaY) : event.wheelDelta ?
										event.wheelDelta : -(event.detail);
			user_data.scale[0]+=delta*0.0005;
			user_data.scale[1]+=delta*0.0005;
			object.setScale(user_data.scale[0], user_data.scale[1]);
		};
		this.addEventListener( 'mousewheel', object, mouseWheel, user_data);
	},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	mousemove	:	マウスをオブジェクトにあててると、div上にhtml要素を描画
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		CanvasObject.event.mouseOverDiv( anime, obj );
	//
	//-------------------------------------------------------------------------
	mouseOverDiv : function ( anime, object, point, element ){
		if( !anime )	return;
		function data( anime, point, element ) {
			this.anime			= anime	;
			this.point			= point;
			this.element		= element;
			this.obj_width		= null;
			this.obj_height		= null;
			this.div_elm		= null;
		};
		if( !point ) {
			var	ss = object.getxywh();
			point = [ss.gx,ss.gy];
		}
		var	user_data = new data( anime, point, element );
		var	mouseMover = function ( event, object, user_data ){
			var	coords
			= CanvasObject.event.mouseCoords(event, object.getCanvasElement());
			var	click
			= CanvasObject.event.isPointInPolygon(coords, object);

			if(!click)	{
				if( user_data.div_elm ) {
				//<div>削除
					document.body.removeChild(user_data.div_elm);
					user_data.div_elm = null;
				}
			}else{
				if( !user_data.div_elm ) {
					if( typeof user_data.element == 'string' ) {
						var	meg_sz = CanvasObject.shape.message_size(canvas.getContext()
							, user_data.element, "16px sans-serif");
						var	p_style = ""
									+ "width: "+meg_sz.width+"px;"
									+ "height: "+meg_sz.height+"px;"
									+ "margin: 0px;"
									+ "padding: 0px;";
						var	pre = document.createElement('pre');
						pre.setAttribute('style', p_style);
						pre.appendChild(document.createTextNode(user_data.element));
						user_data.element = pre;
						user_data.obj_width = meg_sz.width;
						user_data.obj_height = meg_sz.height;
					}else if( typeof user_data.element == 'object' ) {
						if( !user_data.obj_width ) {
							user_data.obj_width = user_data.element.offsetWidth;
						}
						if( !user_data.obj_height ) {
							user_data.obj_height = user_data.element.offsetHeight;
						}
						if( !user_data.obj_width ) {
							user_data.obj_width = 100;
						}
						if( !user_data.obj_height ) {
							user_data.obj_height = 100;
						}
					}else{
						return;
					}

					//<div>生成
					user_data.div_elm = document.createElement('div');
					document.body.appendChild(user_data.div_elm);

					var	f_w=user_data.obj_width;
					var	f_h=user_data.obj_height;
					var	f_x=user_data.point[0];
					var	f_y=user_data.point[1]-f_h;
					var	f_style = ""
								+ "background-color:"
								+ CanvasObject.rgba_style([255,255,255,0.9])+";"
								+ "position: absolute;"
								+ "top: "+f_y+"px;"
								+ "left: "+f_x+"px;"
								+ "width: "+f_w+"px;"
								+ "height: "+f_h+"px;"
								+ "margin: 4px;"
								+ "padding: 4px;"
								+ "text-align: center;"
								+ "vertical-align:middle;"
						;
					user_data.div_elm.setAttribute('style', f_style);

					user_data.div_elm.appendChild(user_data.element);
				}
			}

		};
		this.addEventListener( 'mousemove', object, mouseMover, user_data );
	},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	mousemove	:	マウスをオブジェクトにあててると、div上canvasを作り、吹き出しを描画
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		CanvasObject.event.mouseOverCanvas( anime, obj );
	//
	//-------------------------------------------------------------------------
	mouseOverCanvas : function ( anime, object, point, message ){
		if( !anime )	return;
		function data( anime, point, message ) {
			this.anime			= anime	;
			this.point			= point;
			this.message		= message;
			this.canvas_elm		= null;
		};
		if( !point ) {
			var	ss = object.getxywh();
			point = [ss.gx,ss.gy];
		}
		var	user_data = new data( anime, point, message );
		var	mouseMover = function ( event, object, user_data ){
			var	coords
			= CanvasObject.event.mouseCoords(event, object.getCanvasElement());
			var	click
			= CanvasObject.event.isPointInPolygon(coords, object);

			if(!click)	{
				if( user_data.canvas_elm ) {
				//<div>削除
					var	div = user_data.canvas_elm.parentNode;
					user_data.canvas_elm.parentNode.removeChild(
						user_data.canvas_elm);
					user_data.canvas_elm = null;
					document.body.removeChild(div);
				}
			}else{
				if( !user_data.canvas_elm ) {
					var	meg_sz = CanvasObject.shape.message_size(canvas.getContext()
						, user_data.message, "16px sans-serif");

					//<div>生成
					var	div = document.createElement('div');
					document.body.appendChild(div);

					var	f_w=meg_sz.width*1.5;
					var	f_h=meg_sz.height*2.6;
					var	f_x=user_data.point[0]-f_w*0.2;
					var	f_y=user_data.point[1]-f_h;
					var	f_style = ""
								+ "background-color:"
								+ CanvasObject.rgba_style([255,255,255,0])+";"	//debugのときは、0->1
								+ "position: absolute;"
								+ "top: "+f_y+"px;"
								+ "left: "+f_x+"px;"
								+ "width: "+f_w+"px;"
								+ "height: "+f_h+"px;"
								+ "margin: 4px;"
								+ "padding: 4px;"
								+ "text-align: center;"
								+ "vertical-align:middle;"
						;
					div.setAttribute('style', f_style);

					//<canvas>生成
					user_data.canvas_elm = document.createElement("canvas");

					div.appendChild(user_data.canvas_elm);
					user_data.canvas_elm.width
						= user_data.canvas_elm.parentNode.clientWidth;
					user_data.canvas_elm.height
						= user_data.canvas_elm.parentNode.clientHeight;

					var	balloon_canvas = new CanvasObject.canvas(user_data.canvas_elm);

					//TextBox 描画
					var	option = [["font", "sans-serif" ]
								 ,["font_size", 16]
								 ,["margin",f_h*0.1, f_w*0.1,f_h*0.3,f_w*0.1]
								];
					var	obj = new CanvasObject.graph.TextBox(balloon_canvas, null
						, [f_w*0.5,f_h*0.8*0.5], user_data.message, 5,  option);
					obj.setFillColor([255,255,255,1]);
					obj.setStrokeColor(object.getFillColor());
					obj.setFontColor([0,0,0,1]);
					balloon_canvas.refresh();
				}
			}

		};
		this.addEventListener( 'mousemove', object, mouseMover, user_data );
	},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	モーダルウィンドウ
	//	modal_overlay	:	マウスで obj1 をクリックすると、モーダル
	//						ウィンドウを開き、painting_func()の描画 を表示します。
	//
	//		var	canvas = expandCanvas("ex1");
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		var	obj1 = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	painting_func = function ( event, div, painting_data ) {
	//			return document.createTextNode(painting_data);
	//		}
	//		CanvasObject.event.modal_overlay( anime, obj1, {width:300, height:300, func:painting_func, data:"あいうえお"}  );
	//
	//-------------------------------------------------------------------------
	modal_overlay : function( anime, material, painting_obj ) {

		if (!('width' in painting_obj) || painting_obj.width <= 0 ) {
			painting_obj.width = canvas_element.width*0.5;
		}
		if (!('height' in painting_obj) || painting_obj.height <= 0 ) {
			painting_obj.height = canvas_element.height*0.5;
		}
		var	canvas = material.getCanvas();
		var	canvas_element = canvas.getCanvasElement();
		var	anchorPoint = [canvas_element.width*0.5, canvas_element.height*0.5];

		//--------------------------
		//	下敷き
		//--------------------------
		var	deskPad_bottom = new CanvasObject.shape.paths( canvas
			, CanvasObject.creat_shape.rectangle( anchorPoint, canvas_element.width*0.95, canvas_element.height*0.95 ) );
		deskPad_bottom.setFillColor([0,0,0,0.5]);
		deskPad_bottom.setStrokeColor([null,null,null,0]);
		deskPad_bottom.setShadowColor([74,71,77,0.9]);	//こいねずみ（濃鼠）
		deskPad_bottom.setShadowOffset(4,4);
		deskPad_bottom.setShadowBlur(10);
		deskPad_bottom.setCompositeOperation("lighter");


		//--------------------------
		//	上敷き
		//--------------------------
		var	aspect_ratio = canvas_element.height/canvas_element.width;
		var	ww,hh;
		if( painting_obj.width*aspect_ratio < painting_obj.height ) {
			hh=painting_obj.height;
			ww=hh*aspect_ratio;
		}else{
			ww=painting_obj.width;
			hh=ww*aspect_ratio;
		}
		ww += (canvas_element.width  - ww)*0.5;
		hh += (canvas_element.height - hh)*0.5;
		var	deskPad_top    = new CanvasObject.shape.paths( canvas
			, CanvasObject.creat_shape.rectangle( anchorPoint, ww, hh ) );
		deskPad_top.setFillColor([235,231,225,1]);	//ごふんいろ（胡粉色）
		deskPad_top.setStrokeColor([null,null,null,0]);
		deskPad_top.setShadowColor([240,240,240,1]);	//しろ（白）
		deskPad_top.setShadowOffset(0, 6);
		deskPad_top.setShadowBlur(1);
		deskPad_top.setCompositeOperation("lighter");
		deskPad_top.bind( deskPad_bottom, anchorPoint, ["mount"] );

		//--------------------------
		//	右上の×(close)ボタン
		//--------------------------
		var	margin=2;
		var	ss=deskPad_bottom.getxywh();
		var	w=40,h=40;
		var	x=ss.x2 - w - margin, y=ss.y1 + margin;
		var	closeButton = new CanvasObject.shape.paths( canvas, [[x,y],[x+w,y],[x+w,y+h],[x,y+h]] );
		closeButton.setFillColor([null,null,null,0]);
		closeButton.setStrokeColor([null,null,null,0]);
		closeButton.bind(deskPad_bottom, anchorPoint, ["mount"]);
		var	lines = [
					  [[x+  margin,y+margin], [x+w-margin,y+h-margin]]
					, [[x+w-margin,y+margin], [x+  margin,y+h-margin]]
					];
		for(var	idx=0;idx<lines.length;idx++) {
			var	obj = new CanvasObject.shape.paths( canvas, CanvasObject.creat_shape.line( lines[idx][0],lines[idx][1], 1) );
			obj.setFillColor([240,240,240,1]);
			obj.setStrokeColor([null,null,null,0]);
			obj.setCompositeOperation("lighter");
			obj.bind(closeButton, anchorPoint, ["mount"]);
		}

		//--------------------------
		//	上絵
		//--------------------------
		// div_data:
		//	[0] : <div>element 初期値=null
		//	[1] : <div>表示位置
		//	[2] : painting_obj: {width:<div>width, height:<div>height, func:<div>painting_func, data:<div>painting_data}
		var	drowPoint = [anchorPoint[0]-painting_obj.width*0.5, anchorPoint[1]-painting_obj.height*0.5];
		var	div_data = [ null, drowPoint, painting_obj ];

		//--------------------------
		//	イベント
		//--------------------------
		//deskPad_bottomを x軸上に圧縮して隠す
		deskPad_bottom.setScale(1,0);	// 上下を圧縮

		//--------------------------
		//	イベント
		//	  アクション・アニメーション
		//--------------------------
		// anime_data:
		//	[0] : y方向の縮尺(0～1)
		//			ex) [0]=sin([1]+[2])
		//	[1] : 0:下敷きを開くとき、90:下敷きを閉じるとき
		//	[2] : 下敷きの縮尺の度合
		var	anime_data = [0,90,0];
		var	CloseDeskPad_render = function(anime,deskPad_bottom, anime_data) {
			if( anime_data[2] <= 90 ) {
				anime_data[0] = Math.sin(((anime_data[1]+anime_data[2])/180)*Math.PI);
				deskPad_bottom.setScale( 1, anime_data[0] );	// 上下を縮尺
				anime_data[2] += 5;	//下敷きが開閉するスピード
			}
		};

		//--------------------------
		//	イベント
		//	  下絵をクリック
		//		→ 下敷きを開く
		//--------------------------
		var	mouseMove_func = function( event, this_, div_data ) {
			if( !div_data[0] ) {
			//<div>なしの場合
				var	drowPoint = div_data[1];
				var	painting_obj = div_data[2];
				//<div>生成
				var	div = div_data[0] = document.createElement("div");
				document.body.appendChild(div);
				var	f_style = ""
//							+ "background-color:"
//							+ CanvasObject.rgba_style([240,240,240,1])+";"	//しろ（白）
							+ "position:absolute;"
							+ "top:"+drowPoint[1]+"px;"
							+ "left:"+drowPoint[0]+"px;"
							+ "width:"+painting_obj.width+"px;"
							+ "height:"+painting_obj.height+"px;"
							+ "margin:0px;"
							+ "padding:0px;";
				div.setAttribute( "style", f_style );

				var	elm = painting_obj.func( event, div, painting_obj.data );
				div.appendChild(elm);
			}
		}
		var	mouseClick = function( event, material, user_data ){
			var	coords = CanvasObject.event.mouseCoords( event, material.getCanvasElement() );
			var	click = CanvasObject.event.isPointInPolygon( coords, material );
			if( !click ) return;
			var	deskPad_bottom	= user_data[0];
			var	anime_data		= user_data[1];
			var	div_data		= user_data[2];
			if( anime_data[0] == 1 ) return;	//下敷きが閉じている場合
			anime_data[1]=0;
			anime_data[2]=0;
			anime.add_render_func( deskPad_bottom, CloseDeskPad_render, anime_data );

			if( div_data ) mouseMove_func( null, deskPad_bottom, div_data );
		}
		CanvasObject.event.addEventListener( 'click', material, mouseClick, [deskPad_bottom, anime_data, div_data] );

		//--------------------------
		//	イベント
		//	  ×ボタンをクリック
		//		→ 下敷きを閉じる
		//--------------------------
		var	mouseOut_func = function( event, this_, div_data ) {
			if( div_data[0] ) {
			//<div>存在の場合, <div>削除
				var	div = div_data[0];
				document.body.removeChild(div);
				div_data[0] = null;
				div.setAttribute( "style", "visibility:hidden;" );
			}
		}
		var	mouseClick2 = function( event, closeButton, user_data ){
			var	coords = CanvasObject.event.mouseCoords( event, closeButton.getCanvasElement() );
			var	click = CanvasObject.event.isPointInPolygon( coords, closeButton );
			if( !click ) return;
			var	deskPad_bottom	= user_data[0];
			var	anime_data		= user_data[1];
			var	div_data		= user_data[2];
			anime_data[1]=90;
			anime_data[2]=0;
			anime.add_render_func( deskPad_bottom, CloseDeskPad_render, anime_data );

			if( div_data ) mouseOut_func( null, deskPad_bottom, div_data );
		}
		CanvasObject.event.addEventListener( 'click', closeButton, mouseClick2, [deskPad_bottom, anime_data, div_data] );
	},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	物を投げる (重力なし)
	//	mousedown	:	マウスをオブジェクトにあてて押すとオブジェクトをつかむ
	//	mouseup		:	マウスを離すと、mousedownでつかんだオブジェクトを離す
	//	mousemove	:	マウスを移動すると、mousedownでつかんだオブジェクトを移動
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		CanvasObject.event.touchThrow( anime, obj );
	//
	//-------------------------------------------------------------------------
	touchThrow : function(){	//未使用
		/* ==== pointer setup ==== */
		var	pointer = {
			pos:{x:0,y:0},
			active: false,
			down: function (e, touch) {
				e.preventDefault();
				var	p = touch ? e.touches[0] : e;
				//setCapture : マウスボタンを離すか、document.releaseCapture()が呼び出されるまで、
				//mousedownイベント処理の間、このメソッドが呼び出され、
				//全てのマウスイベントの対象をこの要素へ切り替えます。(翻訳に自信なし)
				(!touch && document.setCapture) && document.setCapture();
				this.pos.x = p.clientX - screen.left;
				this.pos.y = p.clientY - screen.top;
				this.active = true;
			},
			up: function (e, touch) {
				e.preventDefault();
				(!touch && document.releaseCapture) && document.releaseCapture();
				this.active = false;
			},
			move: function (e, touch) {
				e.preventDefault();
				var	p = touch ? e.touches[0] : e;
				if (this.active) {
					this.pos.x = p.clientX - screen.left;
					this.pos.y = p.clientY - screen.top;
				}
			}
		}
		if ('ontouchstart' in window) {
			screen.elem.ontouchstart  = function (e) {pointer.down(e, true);}.bind(pointer);
			screen.elem.ontouchmove   = function (e) {pointer.move(e, true);}.bind(pointer);
			screen.elem.ontouchend    = function (e) {pointer.up  (e, true);}.bind(pointer);
			screen.elem.ontouchcancel = function (e) {pointer.up  (e, true);}.bind(pointer);
		}
		//bind() メソッドは、呼び出された時に新しい関数を生成します。
		//最初の引数 thisArg は新しい関数の this キーワードにセットされます。
		//2 個目以降の引数は、新しい関数より前に、ターゲット関数の引数として与えられます。
		document.addEventListener("mousedown", function (e) {pointer.down(e, false);}.bind(pointer), true);
		document.addEventListener("mousemove", function (e) {pointer.move(e, false);}.bind(pointer), true);
		document.addEventListener("mouseup"  , function (e) {pointer.up  (e, false);}.bind(pointer), true);
	},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	物を投げる (重力あり)
	//	mousedown	:	マウスをオブジェクトにあてて押すとオブジェクトをつかむ
	//	mouseup		:	マウスを離すと、mousedownでつかんだオブジェクトを離す
	//	mousemove	:	マウスを移動すると、mousedownでつかんだオブジェクトを移動
	//	[Anime Effect]
	//	・壁への衝突で反射する効果 (上下左右の壁)
	//	・地面や壁面摩擦による減速効果
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		CanvasObject.event.mouseThrow( anime, obj );
	//
	//-------------------------------------------------------------------------
	mouseThrow : function ( anime, object ){
	//重力の下で、object をマウスで掴んで投げる
		if( !anime )	return;
		function data(anime) {
			this.anime			= anime	;
			this.handle_obj		= false	;
			this.handle_time	= 0		;
			this.handle_pos_s	= false	;
			this.handle_pos_e	= false	;
		};
		var	user_data = new data(anime);
		var	mouseMover = function ( event, object, user_data){
			var	coords
			= CanvasObject.event.mouseCoords(event, object.getCanvasElement());
			if( !user_data.handle_obj ) return;

			if( user_data.handle_obj ) {
				if( user_data.handle_pos_e ) {
					var	mv = CanvasObject.vector.sub(
											coords, user_data.handle_pos_e );
					if( mv[0] == 0 && mv[1] == 0 ) {
					//静止している
						object.setSpeed([0,0]);
						user_data.handle_pos_s = [].concat( coords );
					}else{
					//動いている
						object.setTranslate(CanvasObject.vector.add(
						 object.getAnchorPoint(), mv));
					}
				}
				user_data.handle_time++;
				user_data.handle_pos_e = [].concat( coords );
			}
		};
		var	mouseDown = function ( event, object, user_data){
			var	coords
			= CanvasObject.event.mouseCoords(event, object.getCanvasElement());
			var	click = CanvasObject.event.isPointInPolygon( coords, object );
			if( !click ) return;

			//[削除] 重力が働く効果
			user_data.anime.sub_render_func( object, anime.gravityEffect );
			//[削除] 空気抵抗による減速効果
			user_data.anime.sub_render_func(object, anime.airResistanceEffect);

			object.setSpeed([0,0]);
			user_data.handle_obj = true;
			user_data.handle_time = 0;
			user_data.handle_pos_s = [].concat( coords );
			user_data.handle_pos_e = [].concat( coords );
		};
		var	mouseUp = function ( event, object, user_data){
			var	coords
			= CanvasObject.event.mouseCoords(event, object.getCanvasElement());
			if( !user_data.handle_obj ) return;
			user_data.handle_obj = false;

			// speed の決定
			var	move = CanvasObject.vector.sub( coords, user_data.handle_pos_s );
			if( user_data.handle_time > 0 )	{
				object.setSpeed( [move[0]/user_data.handle_time
								, move[1]/user_data.handle_time] );
			}

			//[追加] 重力が働く効果
			user_data.anime.add_render_func(
				object, anime.gravityEffect, 2.98 );
			//[追加] 空気抵抗による減速効果
			user_data.anime.add_render_func(
				object, anime.airResistanceEffect, 0.995 );
		};
		//地面や壁面摩擦による減速効果
		user_data.anime.add_render_func(
			object, anime.rubbingFrictionEffect, 0.95 );
		//[追加] 壁への衝突で反射する効果
		user_data.anime.add_render_func( object, anime.wallMotionEffect, 0.8 );
		this.addEventListener( 'mousemove', object, mouseMover,user_data);
		this.addEventListener( 'mouseup'  , object, mouseUp   ,user_data);
		this.addEventListener( 'mousedown', object, mouseDown ,user_data);
		return this;
	},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	マウスを追尾する粒子
	//	mousemove	:	マウスを移動すると、一定の半径の外を粒子オブジェクトが
	//					マウスの周りを周回しながら追尾する。
	//	[Anime Effect]
	//	・speed に従った描画
	//	・updateParticle	(original)
	//	・rotateParticle	(original)
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		CanvasObject.event.trailsParticles( anime, obj );
	//
	//-------------------------------------------------------------------------
	trailsParticles : function ( anime, following_object ){
		if( !anime )	return;
		function data(anime, partner, X, Y, radius ) {
			this.anime		= anime	;
			this.partner	= partner;
			this.mouseX		= X | 0;
			this.mouseY		= Y | 0;
			//[mouse を中心に周回する object] の円周近郊のバラケ度合
			this.offset		= -25 + Math.random() * 50;
			//[mouse を中心に周回する object]
			this.speed		= 0.01 + Math.random() * 0.02;	//角速度
			this.angle		= Math.random() * 360;			//角度
			this.radius		= radius;						//円の半径
		};

		var	mouseMover = function ( event, object, user_data ){
			var	ev = event ? event : window.event;
			user_data.mouseX = ev.clientX;
			user_data.mouseY = ev.clientY;
		};
		var	updateParticle = function ( event, object, user_data ){

			var	ss = object.getxywh();
			var	p_ss = user_data.partner.getxywh();

			var	speed_define = 0.0045;
			var	gravity_define = 0.8;
			var	speed = object.getSpeed();
			speed[0] += (p_ss.gx - ss.gx) * speed_define;
			speed[1] += (p_ss.gy - ss.gy) * speed_define;
			speed[0] *= gravity_define;
			speed[1] *= gravity_define;

			object.setSpeed(speed);
		};
		var	rotateParticle = function ( event, object, user_data ){

			// Rotate the particles
			var	particle_x = user_data.mouseX + user_data.offset + Math.cos(user_data.angle) * user_data.radius;
			var	particle_y = user_data.mouseY + user_data.offset + Math.sin(user_data.angle) * user_data.radius;
			user_data.angle += user_data.speed;

			// Reposition a particle if it goes out of screen
			var	canvasElement = object.getCanvasElement();
			var	ss = object.getxywh();
			if (particle_x - ss.width/2/2 <= -user_data.radius / 2) {
				particle_x = 5;
			} else if (particle_x + ss.width/2/2 >= canvasElement.width - user_data.radius / 2) {
				particle_x = canvasElement.width - 5;
			} else if (particle_y - ss.height/2/2 <= -user_data.radius / 2) {
				particle_y = 5;
			} else if (particle_y + ss.height/2/2 >= canvasElement.height - user_data.radius / 2) {
				particle_y = canvasElement.height - 5;
			}

			object.setSpeed([particle_x - ss.gx, particle_y - ss.gy]);
		};

		var	mouse_object = new CanvasObject.shape.paths( canvas );

		var	canvasElement = mouse_object.getCanvasElement();
		var	mouse_user_data = new data(anime, following_object
				, canvasElement.width * 0.5
				, canvasElement.height* 0.5
				, canvasElement.width * 0.1);
		this.addEventListener( 'mousemove', mouse_object, mouseMover, mouse_user_data );
		anime.add_render_func( mouse_object, anime.normalMotionEffect );
		anime.add_render_func( mouse_object, rotateParticle, mouse_user_data );

		var	following_user_data = new data(anime, mouse_object
				, canvasElement.width * 0.5
				, canvasElement.height* 0.5
				, canvasElement.width * 0.1);
		this.addEventListener( 'mousemove', following_object, mouseMover, following_user_data );
		anime.add_render_func( following_object, anime.normalMotionEffect );
		anime.add_render_func( following_object, updateParticle, following_user_data );

		return this;
	},
	//-------------------------------------------------------------------------
	//□ Event Effect
	//	液体粒子をマウスでかき混ぜる
	//	mousedown	:	canvas内でマウスを押すと液体粒子オブジェクトの中に棒を入れる
	//	mouseup		:	マウスを離すと、mousedownで入れた棒を液体粒子オブジェクトから取り出す
	//	mousemove	:	マウスを移動すると、mousedownで入れた棒で液体粒子オブジェクトをかき混ぜる
	//	[Anime Effect]
	//	・壁への衝突で反射する効果 (上下左右の壁)
	//	・ランダムウォーク による速度変化
	//	・空気抵抗による減速効果
	//	・liquidParticlesEffect	(original)
	//
	//		var	obj = new CanvasObject.shape.paths( canvas, [[10,30],[30,30],[20,10]] );
	//		var	anime = new CanvasObject.anime.render( canvas, 20 );
	//		CanvasObject.event.liquidParticles( anime, obj );
	//
	//-------------------------------------------------------------------------
	liquidParticles : function ( anime, object ){
		if( !anime )	return;
		anime.add_render_func( object, null );
		function data(anime, X, Y, toDist, stirDist, blowDist ) {
			this.anime		= anime	;
			this.mouseX		= X;
			this.mouseY		= Y;
			this.mouseVX	= 0;
			this.mouseVY	= 0;
			this.prevMouseX	= X;
			this.prevMouseY	= Y;
			this.isMouseDown= 0;
			this.toDist		= toDist;		//集まる性質
			this.stirDist	= stirDist;		//かき混ぜる
			this.blowDist	= blowDist;		//風が吹く
		};
		var	canvasElement = object.getCanvasElement();
		//マウス情報の初期設定
		var	user_data = new data(anime
			, canvasElement.width * 0.5
			, canvasElement.height* 0.5
			, canvasElement.width * 0.86
			, canvasElement.width * 0.125
			, canvasElement.width * 0.5);

		var	mouseMover = function ( event, object, user_data){
			var	ev = event ? event : window.event;
			user_data.mouseX = ev.clientX;
			user_data.mouseY = ev.clientY;
		};
		var	mouseDown = function ( event, object, user_data){
			user_data.isMouseDown = true;
			return false;
		};
		var	mouseUp = function ( event, object, user_data){
			user_data.isMouseDown = false;
			return false;
		};
		var	liquidParticlesEffect = function ( event, object, user_data){
			user_data.mouseVX	 = user_data.mouseX - user_data.prevMouseX;
			user_data.mouseVY	 = user_data.mouseY - user_data.prevMouseY;
			user_data.prevMouseX = user_data.mouseX;
			user_data.prevMouseY = user_data.mouseY;

			var	canvasElement = object.getCanvasElement();
			var	anchorPoint = object.getAnchorPoint();
			var	speed = object.getSpeed();

			var	dX = anchorPoint[0] - user_data.mouseX;
			var	dY = anchorPoint[1] - user_data.mouseY;
			var	d  = Math.sqrt( dX * dX + dY * dY );
			if( d == 0 ) d = 0.001;
			dX /= d;	//cos(x)
			dY /= d;	//sin(x)

			//マウス(Down)すると風が吹く による速度
			if ( user_data.isMouseDown ){
				//風の影響を受ける範囲の場合
				if ( d < user_data.blowDist ){
					//accelerate
					var	blowAcc = ( 1 - ( d / user_data.blowDist ) ) * 14;
					speed[0] += dX * blowAcc + 0.5 - Math.random();
					speed[1] += dY * blowAcc + 0.5 - Math.random();
				}
			}

			//集まる動き による速度
			if ( d < user_data.toDist ){
				var	toAcc = ( 1 - ( d / user_data.toDist ) ) * canvasElement.width * 0.0014;
				speed[0] -= dX * toAcc;
				speed[1] -= dY * toAcc;
			}

			//かき混ぜる動き による速度
			if ( d < user_data.stirDist ){
				var	mAcc = ( 1 - ( d / user_data.stirDist ) ) * canvasElement.width * 0.00026;
				speed[0] += user_data.mouseVX * mAcc;
				speed[1] += user_data.mouseVY * mAcc;
			}

			//速度のx,y成分の大きさの平均
			var	avgV  = ( Math.abs( speed[0] ) + Math.abs( speed[1] ) ) * 0.5;

			//速度により object の大きさを変化
			var	sc = avgV * 0.45;
			sc = Math.max( Math.min( sc , 3.5 ) , 0.4 );
			object.setScale(sc,sc);

			object.setSpeed(speed);
		};
		//[追加] 空気抵抗による減速効果
		user_data.anime.add_render_func(
			object, anime.airResistanceEffect, 0.96 );
		//[追加] ランダムウォーク による速度変化
		user_data.anime.add_render_func(
			object, anime.randomWalkEffect, 0.1, 3.0 );
		//[追加] 壁への衝突で反射する効果
		user_data.anime.add_render_func( object, anime.wallMotionEffect, 1.0 );
		this.addEventListener( 'mousemove', object, mouseMover,user_data);
		this.addEventListener( 'mouseup'  , object, mouseUp   ,user_data);
		this.addEventListener( 'mousedown', object, mouseDown ,user_data);
		user_data.anime.add_render_func(
			object, liquidParticlesEffect, user_data );
		return this;
	}
};

//-------------------------------------------------------------------------
//グラフ
//-------------------------------------------------------------------------
CanvasObject.graph = {};
CanvasObject.graph.TextBox = CanvasObject.Class({
	super:null,
	super_box:null,
	super_text:null,
	option:null,
	initialize: function( canvas, parent_object, xy, message
		, roundness, option, name ) {
		//	option : [["font", "sans-serif" ]
		//			 ,["font_size", 21]
		//			 ,["width_fix", 30]
		//			 ,["margin", 2,2,2,2]	上,右,下,左
		//			]
		if( !message || message.length == 0 )	return;
		var	center = [0,0];
		CanvasObject.supplement_input_xy_data(center, xy);
		this.super = new CanvasObject.shape.private_base(
			  canvas, center		//anchorPoint
			, (name) ? name : this.CLASS_NAME + "_" + ++this.SEQUENCE[0]
		);
		//option copy
		if( Array.isArray(option) ) {
			this.option = new Array(option.length);
			for(var	pt=0;pt<option.length;pt++) {
				if( Array.isArray(option[pt]) ) {
					this.option[pt] = [].concat(option[pt]);
				}else{
					this.option[pt] = option[pt];
				}
			}
		}
		var	font_size = -1;
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "font_size" ) {
					if( this.option[pt].length> 1 ) {
						font_size = this.option[pt][1];
					}
					break;
				}
			}
		}
		var	font = "sans-serif";
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "font" ) {
					if( this.option[pt].length> 1 ) {
						font = this.option[pt][1];
					}
					break;
				}
			}
		}
		font = (( font_size > 8 ) ? "bold " : "")
			+ (( font_size != -1 ) ? font_size+"px " : "")
			+ font;
		var	width_fix = 0;
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "width_fix" ) {
					if( this.option[pt].length> 1 ) {
						width_fix = this.option[pt][1];
					}
					break;
				}
			}
		}
		//	値を1つ指定した場合： 指定した値が[上下左右]のマージン。
		//	値を2つ指定した場合： 記述した順に[上下][左右]のマージン。
		//	値を3つ指定した場合： 記述した順に[上][左右][下]のマージン。
		//	値を4つ指定した場合： 記述した順に[上][右][下][左]のマージン。
		var	margin = [10,10,10,10];
		var	input_margin = [];
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
						this.option[pt][0] == "margin" ) {
					if( this.option[pt].length > 1 ) {
						input_margin[0] = parseFloat(this.option[pt][1]);
					}
					if( this.option[pt].length > 2 ) {
						input_margin[1] = parseFloat(this.option[pt][2]);
					}
					if( this.option[pt].length > 3 ) {
						input_margin[2] = parseFloat(this.option[pt][3]);
					}
					if( this.option[pt].length > 4 ) {
						input_margin[3] = parseFloat(this.option[pt][4]);
					}
					if( input_margin.length == 1 ) {
						margin[0] = input_margin[0];	//上
						margin[1] = input_margin[0];	//右
						margin[2] = input_margin[0];	//下
						margin[3] = input_margin[0];	//左
					}else if( input_margin.length == 2 ) {
						margin[0] = input_margin[0];	//上
						margin[1] = input_margin[1];	//右
						margin[2] = input_margin[0];	//下
						margin[3] = input_margin[1];	//左
					}else if( input_margin.length == 3 ) {
						margin[0] = input_margin[0];	//上
						margin[1] = input_margin[1];	//右
						margin[2] = input_margin[2];	//下
						margin[3] = input_margin[1];	//左
					}else if( input_margin.length >= 4 ) {
						margin[0] = input_margin[0];	//上
						margin[1] = input_margin[1];	//右
						margin[2] = input_margin[2];	//下
						margin[3] = input_margin[3];	//左
					}
					break;
				}
			}
		}

		//string
		var	text = new CanvasObject.shape.text( canvas, message
			, [0,0], width_fix
			, "[message string] "
				+ this.CLASS_NAME + "_" + ++this.SEQUENCE[0]);
		//フォントサイズがBOXのサイズを決めているため、
		//ここでフォントサイズを設定する。
		//後からフォントサイズを変更した場合は、BOXに綺麗に
		//収まらない可能性がある。
		text.setFont(font);
		this.super_text = text;

		var	text_sz = text.getxywh();
		//左右マージン加算
		var	box_size_width  = text_sz.width  + (margin[1]+margin[3]);
		//上下マージン加算
		var	box_size_height = text_sz.height + (margin[0]+margin[2]);

		//box
		var	box = new CanvasObject.shape.paths(canvas
			, CanvasObject.creat_shape.balloon( center, null, box_size_width
			, box_size_height, roundness), null
			, "[message box] " + this.CLASS_NAME + "_" + ++this.SEQUENCE[0]);
		this.super_box = box;

		//BOX生成後にLayerを再設定して、BOXより上に来るようにする
		text.setLayer(canvas.sequenceNextval("CanvasObject_shape_layer"));
		text.bind(box,center);
	},
	//-------------------------------------------------------------------------
	/*(01)*/	getCanvas				: function()		{return this.super.getCanvas();},
	/*(02)*/	getCanvasElement		: function()		{return this.super.getCanvasElement();},
	/*(03)*/	getContext				: function()		{return this.super.getContext();},
	/*(04)*/	push					: function(o)		{return this;},	//non-use
	/*(05)*/	pop						: function(o)		{return this;},	//non-use
	/*(06)*/	getName					: function()		{return	this.super.getName();},
	/*(07)*/	setStrokeColor			: function(rgba)	{		this.super_box.setStrokeColor(rgba);	return this;},
	/*(08)*/	getStrokeColor			: function()		{return	this.super_box.getStrokeColor();},
	/*(09)*/	setFillColor			: function(rgba)	{		this.super_box.setFillColor(rgba);		return this;},
	/*(10)*/	getFillColor			: function()		{return	this.super_box.getFillColor();},
	/*(11)*/	setFillPattern			: function(i,r)		{		this.super_box.setFillPattern(i,r);		return this;},
	/*(12)*/	setShadowColor			: function(rgba)	{		this.super_box.setShadowColor(rgba);	return this;},
	/*(12)*/	getShadowColor			: function()		{return this.super.getShadowColor();},
	/*(13)*/	setShadowOffset			: function(x,y)		{		this.super_box.setShadowOffset(x,y);	return this;},
	/*(13)*/	getShadowOffset			: function()		{return this.super_box.getShadowOffset();},
	/*(14)*/	setShadowBlur			: function(b)		{		this.super_box.setShadowBlur(b);		return this;},
	/*(14)*/	getShadowBlur			: function()		{return	this.super_box.getShadowBlur();},
	/*(15)*/	setCompositeOperation	: function(co)		{		this.super_box.setCompositeOperation(co);return this;},
	/*(16)*/	setLineWidth			: function(w)		{		this.super_box.setLineWidth(w);			return this;},
	/*(17)*/	getLineWidth			: function()		{return this.super_box.getLineWidth();},
	/*(18)*/	setLineCap				: function(c)		{		this.super_box.setLineCap(c);			return this;},	//non-use
	/*(19)*/	setLineJoin				: function(j)		{		this.super_box.setLineJoin(j);			return this;},	//non-use
	/*(20)*/	setMiterLimit			: function(m)		{		this.super_box.setMiterLimit(m);		return this;},	//non-use
				setFontColor			: function(rgba)	{		this.super_text.setFillColor(rgba);		return this;},
	/*(21)*/	setFont					: function(f)		{		this.super_text.setFont(f);				return this;},
	/*(22)*/	setTextAlign			: function(al)		{		this.super_text.setTextAlign(al);		return this;},
	/*(23)*/	setTextBaseline			: function(bl)		{		this.super_text.setTextBaseline(bl);	return this;},
	/*(24)*/	setLayer				: function(z)		{		this.super_box.setLayer(z);				return this;},
	/*(25)*/	getLayer				: function()		{return	this.super_box.getLayer();},
	/*(26)*/	setScale				: function(x,y)		{		this.super_box.setScale(x,y);			return this;},
	/*(27)*/	getScale				: function()		{return	this.super_box.getScale();},
	/*(28)*/	setRotate				: function(a)		{		this.super_box.setRotate(a);			return this;},
	/*(29)*/	getRotate				: function()		{return	this.super_box.getRotate();},
	/*(30)*/	setAnchorPoint			: function(xy)		{		this.super_box.setAnchorPoint(xy);		return this;},
	/*(31)*/	getAnchorPoint			: function()		{return	this.super_box.getAnchorPoint();},
	/*(32)*/	setTranslate			: function(xy)		{		this.super_box.setTranslate(xy);		return this;},
	/*(33)*/	private_bind_link		: function(xy,obj,opt)											   {return this;},	//non-use
	/*(34)*/	bind					: function(o,xy,opt)											   {return this;},	//non-use
	/*(35)*/	getxywh					: function()		{return	this.super_box.getxywh();},
	/*(36)*/	draw					: function()													   {return this;},	//non-use
	//-------------------------------------------------------------------------
	SEQUENCE:[0],
	CLASS_NAME: "CanvasObject.graph.TextBox"
});
CanvasObject.graph.TextBox.prototype.toString = function () {
	var	s = this.getxywh();
	var	str  = this.super + "\n";
		str += "class name ["+this.CLASS_NAME+"]" + "\n";
		str += "opposite vertices ("+Math.floor(s.x1)
								+", "+Math.floor(s.y1)
							+")⇔("+Math.floor(s.x2)+", "
				+Math.floor(s.y2)+")" + "\n";
		str += "            width  "+Math.floor(s.width)
						+"  height "+Math.floor(s.height);
	return	str;
}
/*
		var	canvas= expandCanvas("ex");

		var	x=150,y=180,radius=100;
		var	data =  [["AAA",d()]
					 ,["BBB",d()]
					 ,["CCC",d()]
					 ,["DDD",d()]
					 ,["EEE",d()]
					 ,["FFF",d()]
					 ,["JJJ",d()]
					 ,["HHH",d()]
					];
		var	option = [
						 ["font", "sans-serif"]
						,["title", "pie chart (A)"]
						,["title", "damo A"]
						,["inner_arc", radius*0.5, "undefined", "<damo>", complementaryColor]
						,["reference_line"]
					];
		//[カラーユニバーサルデザイン推奨配色]
		//大面積用の高明度の色（ベースカラー）
		var	color =['#ffd1d1'
					,'#ffff99'
					,'#cbf266'
					,'#b4ebfa'
					,'#edc58f'
					,'#87e7b0'
					,'#c7b2de'];
		var	obj = new CanvasObject.graph.PieChart( canvas, [x,y], radius, data, option );
		obj.setGraphColor(color);
		obj.setFillColor(complementaryColor);
		obj.setStrokeColor([255,255,255,0.1]);
		obj.setShadowOffset(3,-3);				//影オフセット
		obj.setShadowBlur(3);					//影ぼかしレベル

		canvas.refresh();
*/
CanvasObject.graph.PieChart = CanvasObject.Class({
	super:null,
	super_arc_arr:null,
	super_text_arr:null,
	super_rect_arr:null,
	super_rect_text_arr:null,
	super_ref_arr:null,
	super_title_arr:null,
	super_inner_arc:null,
	object_arr:null,
	radius:0,
	font:"sans-serif",
//	font:"ＭＳ 明朝",
//	font:"ＭＳ ゴシック",
	data:null,
	option:null,
	color:null,
	initialize: function( canvas, xy, radius, data, option, name ) {

		this.super_arc_arr = [];
		this.super_text_arr = [];
		this.super_rect_arr = [];
		this.super_rect_text_arr = [];
		this.super_ref_arr = [];
		this.super_title_arr = [];
		this.super_inner_arc = [];
		this.object_arr = [];

		var	center = [0,0];
		CanvasObject.supplement_input_xy_data(center, xy);

		this.super = new CanvasObject.shape.private_base(
			  canvas, center		//anchorPoint
			, (name) ? name : this.CLASS_NAME + "_" + ++this.SEQUENCE[0]
		);

		if( isFloat(radius) )	this.radius = parseFloat(radius);
		else					this.radius = 1.0;

		var	IDX_NM  = 0;
		var	IDX_VAL = 1;
		var	IDX_PER = 2;

		//data copy
		this.data = new Array(data.length);
		for(var	dt=0;dt<data.length;dt++) {
			this.data[dt] = [];
			this.data[dt].push(data[dt][IDX_NM].toString());	//項目名
			this.data[dt].push(parseFloat(data[dt][IDX_VAL]));	//データ値
		}
		//total算出
		var	total = 0;
		for(var	dt=0;dt<this.data.length;dt++) {
			if( isFloat(this.data[dt][IDX_VAL]) ) {
				this.data[dt][IDX_VAL] = parseFloat(this.data[dt][IDX_VAL]);
			}else	this.data[dt][IDX_VAL] = 1.0;
			total += this.data[dt][IDX_VAL];
		}
		//％算出
		for(var	dt=0;dt<this.data.length;dt++) {
			this.data[dt].push(this.data[dt][IDX_VAL]/total);
		}
		this.data.sort(
			function(a,b){
				if( a[IDX_PER] < b[IDX_PER] )	return  1;
				else 							return -1;
			}
		);
		//その他 算出
		// 5% 未満は 弧を描画するのが困難であるため、その他にまとめる
		var	other = 0.05;
		for(var	dt=0;dt<this.data.length &&
			this.data[dt][IDX_PER]>=other;dt++) {}
		//その他が残り１個の場合は、そのまま出す
		if( dt+1 == this.data.length ) dt++;
		//残りはその他にまとめる
		if( dt<this.data.length ) {
			var	other_str=[];
			for(var	idx=dt;idx<this.data.length;idx++) {
				other_str.push(this.data[idx][IDX_NM]);
			}
			if(other_str.join(",").length > 10) {
				other_str = other_str.slice(0,3);
				other_str.push("...");
			}
			this.data = this.data.slice(0,dt);
			var	total_wk = 0;
			for(var	dt=0;dt<this.data.length;dt++) {
				total_wk += this.data[dt][IDX_VAL];
			}
			//その他追加
			this.data.push(["その他"+"("+other_str.join(",")+")"
				,total-total_wk,(total-total_wk)/total]);
		}

		//option copy
		if( Array.isArray(option) ) {
			this.option = new Array(option.length);
			for(var	pt=0;pt<option.length;pt++) {
				if( Array.isArray(option[pt]) ) {
					this.option[pt] = [].concat(option[pt]);
				}else{
					this.option[pt] = option[pt];
				}
			}
		}

		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "font" ) {
					if( this.option[pt].length> 1 ) {
						this.font = this.option[pt][1];
					}
					break;
				}
			}
		}

		var	reference_ratio = 0;
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "reference_line" ) {
					reference_ratio = 10;
					break;
				}
			}
		}

		var	inner_radius = 0;
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "inner_arc" ) {
					if( this.option[pt].length> 1 ) {
						inner_radius = this.option[pt][1];
					}
					break;
				}
			}
		}

		var	color1 =[[ 50,102,204,1.0]
					,[220, 56, 18,1.0]
					,[255,155,  3,1.0]
					,[ 15,148, 33,1.0]
					,[153,  0,152,1.0]
					,[  1,154,199,1.0]
					,[222, 68,119,1.0]
					,[102,170,  0,1.0]];
		//url:http://jfly.iam.u-tokyo.ac.jp/colorset/
		//[カラーユニバーサルデザイン推奨配色]
		//小面積用の高彩度の色（アクセントカラー）
		var	color2 =['#ff2800'
					,'#faf500'
					,'#35a16b'
					,'#0041ff'
					,'#66ccff'
					,'#ff99a0'
					,'#ff9900'
					,'#9a0079'
					,'#663300'];
		//大面積用の高明度の色（ベースカラー）
		var	color3 =['#ffd1d1'
					,'#ffff99'
					,'#cbf266'
					,'#b4ebfa'
					,'#edc58f'
					,'#87e7b0'
					,'#c7b2de'];
		//大面積用の高明度の色（ベースカラー）
		var	color4 =['#ffd1d1'
					,'#ffff99'
					,'#cbf266'
					,'#b4ebfa'
					,'#edc58f'
					,'#87e7b0'
					,'#c7b2de'];
		//無彩色
		var	color5 =['#ffffff'
					,'#c8c8cb'
					,'#7f878f'
					,'#000000'];
		var	color6=['#e0440e', '#e6693e', '#ec8f6e', '#f3b49f', '#f6c7b6'];
		this.setGraphColor(color1);		//set arc.color

		//[pie chart]
		var	cur=0;
		for(var	dt=0;dt<this.data.length;dt++) {

			//arc
			var	repetition = ( this.radius*2.0*Math.PI/4 > 36 )
							 ? this.radius*2.0*Math.PI/4 : 36;
			var	points = null;
			if( this.data[dt][IDX_PER] > 0.001/*%*/ ) {
				points = CanvasObject.creat_shape.regular_polygon_base(
					  center
					,    1,    0, repetition,  this.radius, null
					, null, null,       null, inner_radius, null
					, cur*360, (cur+this.data[dt][IDX_PER])*360
					, 0, false );
			}
			cur+=this.data[dt][IDX_PER];

			var	arc = new CanvasObject.shape.paths( canvas, points, null
				, "[arc] "
					+ ((this.data[dt][IDX_NM])
					  ? this.data[dt][IDX_NM]
					  : this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
			);
			arc.setAnchorPoint(center);
			arc.setFillColor(this.color[dt%this.color.length]);
			arc.setStrokeColor([255,255,255,1]);
			arc.setLineWidth(2);
			this.super_arc_arr.push(arc);

			//string
			if( this.data[dt][IDX_PER] > 0.01/*%*/ &&
				this.radius*0.12 > 8 ) {
				//表示位置を綺麗に扇の内部に収めるため、
				//弧の長さ、半径がある程度ある場合に表示
				var	convex_end_position    = (inner_radius>0)
						? parseInt(points.length/2)
						: points.length;
				var	convex_center_position = (inner_radius>0)
						? parseInt(convex_end_position/2)
						: parseInt((points.length-1)/2);

				//points_textの座標の重心を表示位置とする
				var	points_text = [];
				//中心
				points_text.push(center);
				//外周弧の真ん中の端の座標を 中心から離すため、２回使う
				points_text.push(points[convex_center_position]);
				points_text.push(points[convex_center_position]);
				if( points.length > 4 ) {
					//外周弧の左端 30%
					points_text.push(
						points[parseInt(convex_end_position*0.3)-1]);
					//外周弧の右端 70%
					points_text.push(
						points[parseInt(convex_end_position*0.7)-1]);
				}
				// % を表示。数値は桁が多いと表示がきれいではない為、
				// 使用しない。
				var	text = new CanvasObject.shape.text( canvas
					, (Math.round(this.data[dt][IDX_PER]*100*10)/10).toString()
					, CanvasObject.shape.centroid(points_text), 0
					, "[string] " + ((this.data[dt][IDX_NM])
						? this.data[dt][IDX_NM]
						: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
				);
				text.bind(arc,text.getAnchorPoint(), ["mount"]);
				text.setFillColor([255,255,255,1.0]);
				var	font_sz = parseInt(this.radius*0.12);
				if( font_sz <  8 )	font_sz = 8;
				if( font_sz > 48 )	font_sz = 48;
				text.setFont((( font_sz > 24 ) ? "bold " : "" )
					+ font_sz+"px "+this.font);
				this.super_text_arr.push(text);
			}
		}

		//reference line
		if( reference_ratio > 0 ) {
			var	vertices = 2.0*Math.PI*this.radius;
			var	reference_cur = 0;
			for(var	idx=0;idx<vertices;idx++) {
				var	red = (idx/vertices)*2.0*Math.PI - Math.PI/2.0;
				if( red/Math.PI/2.0 + 0.25 >= reference_cur/100 ) {
					var	x = this.radius*Math.cos(red);
					var	y = this.radius*Math.sin(red);
					reference_cur+=reference_ratio;
					var	ref = new CanvasObject.shape.paths( canvas
						,[[    x+center[0],     y+center[1]]
						, [0.9*x+center[0], 0.9*y+center[1]]], null
						,"[reference line] " + ((name) ? name
							: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
					);
					ref.setLineWidth(0.5);
					ref.bind(this.super_arc_arr[0],center, ["mount"]);
					ref.setStrokeColor([255,255,255,1.0]);
					this.super_ref_arr.push(ref);
				}
			}
		}

		//--------------------------
		//	option (凡例)
		//--------------------------
		var	legend = true;
		var	legend_no_arr = [ "off","false","null","0" ];
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "legend" ) {
					legend = false;
					if( this.option[pt].length> 1 ) {
						if( legend_no_arr.indexOf( this.option[pt][1].toString().toLowerCase() ) >= 0 ) {
							legend = false;
						}else{
							legend = true;
						}
					}
					break;
				}
			}
		}
		if( legend ) {
			//[Explanation of the figure]
			var	dx=0,dy=0;
			var	rait=[1.2,1.0];
			for(var	dt=0;dt<this.data.length;dt++) {
				//四角の大きさを12x12とする
				var	rect = new CanvasObject.shape.paths(canvas
					, CanvasObject.creat_shape.rectangle(
						[dx+center[0]+this.radius*rait[0]+12/2
						,dy+center[1]-this.radius*rait[1]+12/2]
						, 12, 12 )
				);
				//四角の色は扇の色に合わせる
				rect.setFillColor(this.color[dt%this.color.length]);
				rect.setStrokeColor([null,null,null,0]);
				rect.bind(this.super_arc_arr[dt],center, ["mount"]);
				this.super_rect_arr.push(rect);

				//string
				//四角の脇の文言のフォントの大きさを12とする
				var	font = "12px "+this.font;
				var	msg_sz = CanvasObject.shape.message_size(
					this.super.getContext(), this.data[dt][IDX_NM], font);
				var	text = new CanvasObject.shape.text( canvas
					, this.data[dt][IDX_NM], [0,0], 0
					, "[Explanation string] " + ((this.data[dt][IDX_NM])
						? this.data[dt][IDX_NM]
						: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
				);
				text.bind(rect,[dx+center[0]+this.radius*rait[0]+msg_sz.width/2+24
					, dy+center[1]-this.radius*rait[1]+4], ["mount"]);
				text.setFont(font);
				this.super_rect_text_arr.push(text);
				dy+=12+0.06*this.radius;
			}
		}

		//--------------------------
		//	option (タイトル)
		//--------------------------
		//title
		if( Array.isArray(this.option) ) {
			//タイトル行数
			var	title_line_cnt = 0;
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "title" ) {
					title_line_cnt++;
				}
			}
			//タイトル行の高さ算出
			var	font_sz = parseInt(this.radius*0.18);
			if( font_sz < 12 )	font_sz = 12;
			if( font_sz > 48 )	font_sz = 48;
			var	font = (( this.radius*0.18 > 12 ) ? "bold " : "" )
			+ font_sz+"px "+this.font;
			var	title_sz = CanvasObject.shape.text_size(this.getContext()
				, "title", font);
			var	title_height = title_sz.height * title_line_cnt;

			title_line_cnt=0;
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "title" ) {
					var	title = new CanvasObject.shape.text( canvas
						, this.option[pt][1], [0,0], 0
						, "[title string] " + (( this.option[pt][1])
							? this.option[pt][1]
							: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
					);
					title.bind(this.super_arc_arr[0],[center[0]
						, center[1]-this.radius-title_height
						+title_sz.height * title_line_cnt], ["mount"]);
					title_line_cnt++;
					title.setFont(font);
					title.effect("inset");
					this.super_title_arr.push(title);
				}
			}
		}

		//inner arc
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "inner_arc" ) {
					var	inner_radius = this.option[pt][1];
					// inner cercle の色が定義されている場合
					// 円を描画して塗潰す
					if( this.option[pt].length> 1 && this.option[pt][2] ) {
						var	arc = new CanvasObject.shape.paths( canvas
						, CanvasObject.creat_shape.arc( center, inner_radius ), null
						, "[inner arc] " + ((this.option[pt][1])
							? this.option[pt][1]
							: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
						);
						arc.setFillColor(this.option[pt][2]);
						arc.setStrokeColor([null,null,null,0]);
						arc.bind(this.super_arc_arr[0],center, ["mount"]);
						this.super_inner_arc.push(arc);
					}

					// inner cercle に書く文言が定義されている場合
					if( this.option[pt].length> 2 && this.option[pt][3]
						&& this.option[pt][3].length > 0 ) {
						var	font_sz = parseInt(inner_radius*0.3);
						if( font_sz <  8 )	font_sz = 8;
						if( font_sz > 48 )	font_sz = 48;
						var	font = (( inner_radius*0.18 > 8 ) ? "bold " : "" )
							+ font_sz+"px "+this.font;
						var	inner_arc_sz = CanvasObject.shape.message_size(
							this.getContext(), this.option[pt][3], font);
						//文言の幅が inner cercle の直径に収まる場合、
						//文言を書く
						if( inner_arc_sz.width < 2*inner_radius ) {
							var	inner_arc = new CanvasObject.shape.text(
								canvas, this.option[pt][3], center, 0
								, "[title string] " + (( this.option[pt][3])
									? this.option[pt][3]
									: this.CLASS_NAME
									+ "_" + ++this.SEQUENCE[0])
							);
							inner_arc.setFont(font);
							if( this.option[pt].length> 3 &&
							this.option[pt][4] ) {
								var	rgba = this.option[pt][4];
							}
							if(rgba)	inner_arc.setFillColor(rgba);
							inner_arc.bind(arc, center, ["mount"]);
							this.super_inner_arc.push(inner_arc);
						}
					}
				}
			}
		}

		this.object_arr = this.object_arr.concat(
							 this.super_arc_arr
							,this.super_text_arr
							,this.super_rect_arr
							,this.super_rect_text_arr
							,this.super_ref_arr
							,this.super_title_arr
							,this.super_inner_arc
						);
		//layer_z の大きさでソート
		this.object_arr.sort(
			function(a,b){
				if( a.getLayer() > b.getLayer() )	return  1;
				else								return -1;
			}
		);

		//event 処理
		var	mouseMove_func = function( event, this_, user_data) {
			var	blowoffPoint
			= CanvasObject.event.mouseCoords(event, this_.getCanvasElement());
			var	click
			= CanvasObject.event.isPointInPolygon(blowoffPoint, this_);

			//<div>削除
			mouseOut_func( event, this_, user_data);

			if(!click)	return;

			//<div>生成
			var	div = document.createElement("div");
			document.body.appendChild(div);

			var	message = user_data.data[0]+"\n"
					+ Number(user_data.data[1]).commify()
					+ "  ( "+Math.round(user_data.data[2]*100*10)/10 + " % )";
			var	meg_sz = CanvasObject.shape.message_size(canvas.getContext()
				, message, "16px sans-serif");
			var	f_w=meg_sz.width+80;
			var	f_h=meg_sz.height+60;
			var	f_x=blowoffPoint[0];
			var	f_y=blowoffPoint[1]-f_h;
			var	f_style = ""
//						+ "background-color:"
//						+ CanvasObject.rgba_style([200,0,100,0.1])+";"
						+ "position: absolute;"
						+ "top: "+f_y+"px;"
						+ "left: "+f_x+"px;"
						+ "width: "+f_w+"px;"
						+ "height: "+f_h+"px;"
						+ "margin: 0px;"
						+ "padding: 0px;";
			div.setAttribute("style", f_style);
			//<canvas>生成
			var	balloon_canvas_elm = document.createElement("canvas");
			this_.balloon_canvas_elm = balloon_canvas_elm;

			div.appendChild(balloon_canvas_elm);
			balloon_canvas_elm.width
				= balloon_canvas_elm.parentNode.clientWidth;
			balloon_canvas_elm.height
				= balloon_canvas_elm.parentNode.clientHeight;

			var	balloon_canvas = new CanvasObject.canvas(balloon_canvas_elm);

			//TextBox 描画
			var	option = [["font", "sans-serif" ]
						 ,["font_size", 16]
						 ,["margin", 20,10,20,30]
						];
			var	obj = new CanvasObject.graph.TextBox(balloon_canvas, null
				, [f_w*0.5,f_h*0.8*0.5], message, 20,  option);
			obj.setFillColor([255,255,255,1]);
			obj.setStrokeColor(this_.getFillColor());
			obj.setFontColor([0,0,0,1]);
			balloon_canvas.refresh();
		};
		var	mouseOut_func = function ( event, this_, user_data){
			if( this_.balloon_canvas_elm ) {
			//<div>削除
				var	div = this_.balloon_canvas_elm.parentNode;
				this_.balloon_canvas_elm.parentNode.removeChild(
					this_.balloon_canvas_elm);
				this_.balloon_canvas_elm = null;
				document.body.removeChild(div);
			}
		};
		var	click_off = function( event, this_, user_data) {
			this_.click=false;
			this_.setStrokeColor(user_data.stroke_color);
		};
		var	click_func = function( event, this_, user_data) {
			var	coords
			= CanvasObject.event.mouseCoords(event, this_.getCanvasElement());
			var	click = CanvasObject.event.isPointInPolygon(coords, this_);

			click_off( event, this_, user_data);

			if(!click)	return;

			this_.click=true;
			var	fillColor = this_.getFillColor();
			if( Array.isArray(fillColor)) {
				this_.setStrokeColor([
					 fillColor[0]+(255-fillColor[0])*0.5
					,fillColor[1]+(255-fillColor[1])*0.5
					,fillColor[2]+(255-fillColor[2])*0.5
					,1]);
			}else{
				this_.setStrokeColor(fillColor);
			}
		};
		var	mouseWheel_func = function( event, this_, user_data) {
			var	delta = event.deltaY ? -(event.deltaY) :
					event.wheelDelta ? event.wheelDelta : -(event.detail);
			user_data.scaleMagnification_x+=delta*0.0005;
			user_data.scaleMagnification_y+=delta*0.0005;
			user_data.this.setScale(user_data.scaleMagnification_x
				, user_data.scaleMagnification_y);
		}
		for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
			this.super_arc_arr[idx].balloon_canvas_elm = null;
			CanvasObject.event.addEventListener( 'mousemove'
				, this.super_arc_arr[idx], mouseMove_func, {
				 this:this
				,data:this.data[idx]				//吹き出しデータ
			});
			CanvasObject.event.addEventListener( 'mouseout'
				, this.super_arc_arr[idx], mouseOut_func , {
				 this:this
			});
			CanvasObject.event.addEventListener( 'click'
				, this.super_arc_arr[idx], click_func     , {
				 this:this
					//戻すときに使う元の枠線の色
				,stroke_color:this.super_arc_arr[idx].getStrokeColor()
					//戻すときに使う元の枠線の幅
				,line_width:this.super_arc_arr[idx].getLineWidth()
				,data:this.data[idx]			//吹き出しデータ
			});
			CanvasObject.event.addEventListener( 'mousewheel'
				, this.super_arc_arr[idx], mouseWheel_func, {
				 this:this
				,scaleMagnification_x:1
				,scaleMagnification_y:1
			});
		}
	},
	//-------------------------------------------------------------------------
	/*(01)*/	getCanvas				: function()		{return this.super.getCanvas();},
	/*(02)*/	getCanvasElement		: function()		{return this.super.getCanvasElement();},
	/*(03)*/	getContext				: function()		{return this.super.getContext();},
	/*(04)*/	push					: function(o)		{return this;},	//non-use
	/*(05)*/	pop						: function(o)		{return this;},	//non-use
	/*(06)*/	getName					: function()		{return	this.super.getName();},
	/*(07)*/	setStrokeColor			: function(rgba)	{
					this.super.setStrokeColor(rgba);
					for(var	dt=0;dt<this.super_arc_arr.length;dt++) {
						this.super_arc_arr[dt].setStrokeColor(rgba);
					}
					return this;
				},
	/*(08)*/	getStrokeColor			: function()		{return	this.super.getStrokeColor();},
	/*(09)*/	setFillColor			: function(rgba)	{
					this.super.setFillColor(rgba);
					for(var	idx=0;idx<this.super_rect_text_arr.length;idx++) {
						this.super_rect_text_arr[idx].setFillColor(rgba);
					}
					for(var	idx=0;idx<this.super_title_arr.length;idx++) {
						this.super_title_arr[idx].setFillColor(rgba);
					}
					return this;
				},
	/*(10)*/	getFillColor			: function()		{return	this.super.getFillColor();},
	/*(11)*/	setFillPattern			: function(i,r)		{		this.super.setFillPattern(i,r);		return this;},
	/*(12)*/	setShadowColor			: function(rgba)	{
					this.super.setShadowColor(rgba);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setShadowColor(rgba);
					}
					return this;
				},
	/*(12)*/	getShadowColor			: function()		{return this.super.getShadowColor();},
	/*(13)*/	setShadowOffset			: function(x,y)		{
					this.super.setShadowOffset(x,y);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setShadowOffset(x,y);
					}
					return this;
				},
	/*(13)*/	getShadowOffset			: function()		{return this.super.getShadowOffset();},
	/*(14)*/	setShadowBlur			: function(b)		{
					this.super.setShadowBlur(b);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setShadowBlur(b);
					}
					return this;
				},
	/*(14)*/	getShadowBlur			: function()		{return	this.super.getShadowBlur();},
	/*(15)*/	setCompositeOperation	: function(co)		{		this.super.setCompositeOperation(co);return this;},
	/*(16)*/	setLineWidth			: function(w)		{
					this.super.setLineWidth(w);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setLineWidth(w);
					}
					return this;
				},
	/*(17)*/	getLineWidth			: function()		{return this.super.getLineWidth();},
	/*(18)*/	setLineCap				: function(c)		{
					this.super.setLineCap(c);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setLineCap(c);
					}
					return this;
				},
	/*(19)*/	setLineJoin				: function(j)		{
					this.super.setLineJoin(j);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setLineJoin(j);
					}
					return this;
				},
	/*(20)*/	setMiterLimit			: function(m)		{
					this.super.setMiterLimit(m);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setMiterLimit(m);
					}
					return this;
				},
	/*(21)*/	setFont					: function(f)		{
					this.super.setFont(f);
					for(var	idx=0;idx<this.super_text_arr.length;idx++) {
						this.super_text_arr[idx].setFont(f);
					}
					return this;
				},
	/*(22)*/	setTextAlign			: function(al)		{
					this.super.setTextAlign(al);
					for(var	idx=0;idx<this.super_text_arr.length;idx++) {
						this.super_text_arr[idx].setTextAlign(al);
					}
					return this;
				},
	/*(23)*/	setTextBaseline			: function(bl)		{
					this.super.setTextBaseline(bl);
					for(var	idx=0;idx<this.super_text_arr.length;idx++) {
						this.super_text_arr[idx].setTextBaseline(bl);
					}
					return this;
				},
	/*(24)*/	setLayer				: function(z)		{
					//使用している object のlayer 値を全て更新する
					var	layer_bf = this.getLayer();
					this.super.setLayer(z);
					var	layer_af = this.getLayer();
					var	layer_add = layer_af - layer_bf;
					for(var	idx=0;idx<this.object_arr.length;idx++) {
						var	layer = this.object_arr[idx].getLayer();
						this.object_arr[idx].setLayer(layer+layer_add);
					}
					return this;
				},
	/*(25)*/	getLayer				: function()		{return	this.super.getLayer();},
	/*(26)*/	setScale				: function(x,y)		{
					this.super.setScale(x,y);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setScale(x,y);
					}
					return this;
				},
	/*(27)*/	getScale				: function()		{return	this.super.getScale();},
	/*(28)*/	setRotate				: function(a)		{
					this.super.setRotate(a);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setRotate(a);
					}
					return this;
				},
	/*(29)*/	getRotate				: function()		{return	this.super.getRotate();},
	/*(30)*/	setAnchorPoint			: function(xy)		{		this.super.setAnchorPoint(xy);		return this;},
	/*(31)*/	getAnchorPoint			: function()		{return	this.super.getAnchorPoint();},
	/*(32)*/	setTranslate		: function(xy)		{
					this.super.setTranslate(xy);
					for(var	idx=0;idx<this.super_arc_arr.length;idx++) {
						this.super_arc_arr[idx].setTranslate(xy);
					}
					return this;
				},
	/*(33)*/	private_bind_link		: function(xy,o,p)	{return	this;},
	/*(34)*/	bind					: function(o,xy,p)	{return	this;},
	/*(35)*/	getxywh					: function()		{
					var	x1=0,y1=0,x2=0,y2=0,gx=0,gy=0;
					if( this.object_arr.length > 0 ) {
						var	ss = this.object_arr[0].getxywh();
						x1 = ss.x1;
						y1 = ss.y1;
						x2 = ss.x2;
						y2 = ss.y2;
						for(var	idx=1;idx<this.object_arr.length;idx++) {
							ss = this.object_arr[idx].getxywh();
							x1 = Math.min(x1,ss.x1);
							y1 = Math.min(y1,ss.y1);
							x2 = Math.max(x2,ss.x2);
							y2 = Math.max(y2,ss.y2);
						}
					}
					var	anchorPoint = this.getAnchorPoint();
					return {x1:x1,y1:y1,x2:x2,y2:y2
							,gx:anchorPoint[0],gy:anchorPoint[1]
							,width:x2-x1,height:y2-y1};
				},
	/*(36)*/	draw					: function()		{return	this;},
	//-------------------------------------------------------------------------
				setGraphColor			: function(color_arr)	{
					this.color = new Array(color_arr.length);
					for(var	idx=0;idx<color_arr.length;idx++) {
						this.color[idx]
						= CanvasObject.supplement_input_rgba_data(
							this.color[idx], color_arr[idx]);
					}
					for(var	dt=0;dt<this.super_arc_arr.length;dt++) {
						this.super_arc_arr[dt].setFillColor(
							this.color[dt%this.color.length]);
					}
					for(var	dt=0;dt<this.super_rect_arr.length;dt++) {
						this.super_rect_arr[dt].setFillColor(
							this.color[dt%this.color.length]);
					}
					return this;
				},
				private_RtScCalc		: function()		{return	this.super.private_RtScCalc();},
				private_BondingCalc		: function()		{return	this.super.private_BondingCalc();},
				point					: function(p)		{return this.super.point(p);},
	SEQUENCE:[0],
	CLASS_NAME: "CanvasObject.graph.PieChart"
});
CanvasObject.graph.PieChart.prototype.toString = function () {
	var	s = this.getxywh();
	var	str  = this.super + "\n";
		str += "class name ["+this.CLASS_NAME+"]" + "\n";
		str += "opposite vertices ("+Math.floor(s.x1)
								+", "+Math.floor(s.y1)
							+")⇔("+Math.floor(s.x2)+", "
				+Math.floor(s.y2)+")" + "\n";
		str += "            width  "+Math.floor(s.width)
						+"  height "+Math.floor(s.height);
	return	str;
}
/*
		var	canvas= expandCanvas("ex");

		var	x=400,y=400,width=rd(),height=rd();
			 // ↓x軸のメモリ ↓これ以降y軸の値
		var	data = [
			  ['Year'	,'Sales'	,'Expenses'		//←データの名前
			],['2004'	,1000		,400
			],['2005'	,1170		,460
			],['2006'	,660		,1120
			],['2007'	,1030		,540
			]];

		var	option = [];
		option.push(["axis_x_division", 3]);
		option.push(["axis_y_division", null]);
		option.push(["axis_x_division_scale", 50]);
		option.push(["axis_y_division_scale", null]);
		option.push(["axis_x_range", 0, 300]);
		option.push(["axis_y_range", 0, 300]);

		var	color =['#ffd1d1'
					,'#ffff99'
					,'#cbf266'
					,'#b4ebfa'
					,'#edc58f'
					,'#87e7b0'
					,'#c7b2de'];
		var	obj = new CanvasObject.graph.LineChart(canvas, [x,y], width, height, data, option);
		obj.setGraphColor(color);
		obj.setFillColor(complementaryColor);
		obj.setStrokeColor([255,255,255,0.1]);
		obj.setShadowOffset(3,-3);				//影オフセット
		obj.setShadowBlur(3);					//影ぼかしレベル

		canvas.refresh();

				data_tmp = new Array(data.length);
				for(var	dt=0;dt<data.length;dt++) {
					data_tmp[dt] = [].concat(data[dt]);
				}
				var	row,col;
				for(var	row=1,col=data_tmp[0].length;row<data_tmp.length;row++) {
					col = Math.min( col, data_tmp[row].length );
				}
*/
CanvasObject.graph.LineChart = CanvasObject.Class({
	super:null,
	super_rectangle_arr:null,
	super_title_arr:null,
	super_axis_x_arr:null,
	super_axis_y_arr:null,
	super_axis_x_reference_arr:null,
	super_axis_y_reference_arr:null,
	super_scale_text_arr:null,
	super_axis_x_guide_arr:null,
	super_axis_y_guide_arr:null,		//未使用
	super_axis_x_title_arr:null,
	super_axis_y_title_arr:null,
	super_data_line_arr_arr:null,
	super_data_circle_arr_arr:null,
	super_rect_arr:null,
	super_rect_text_arr:null,
	object_arr:null,
	font:"sans-serif",
	data:null,
	option:null,
	axis_y_value_of_scale:null,
	axis_x_value_of_scale:null,
	data_name:null,
	color:null,
	initialize: function( canvas, xy, width, height, data, option, name ) {

		this.super_rectangle_arr = [];
		this.super_title_arr = [];
		this.super_axis_x_arr = [];
		this.super_axis_y_arr = [];
		this.super_axis_x_reference_arr = [];
		this.super_axis_y_reference_arr = [];
		this.super_scale_text_arr = [];
		this.super_axis_x_guide_arr = [];
		this.super_axis_y_guide_arr = [];
		this.super_axis_x_title_arr = [];
		this.super_axis_y_title_arr = [];
		this.super_data_line_arr_arr = [];
		this.super_data_circle_arr_arr = [];
		this.super_rect_arr = [];
		this.super_rect_text_arr = [];
		this.object_arr = [];
		this.data = [];
		this.option = [];
		this.axis_y_value_of_scale = [];
		this.axis_x_value_of_scale = [];
		this.data_name = [];

		//
		//	┠─┬─┬─┬─┬─┬─┬─┬─┐
		//	┃  │  │  │  │  │  │  │  │
		//	┠─┼─┼─┼─┼─┼─┼─┼─┤
		//	┃  │  │  │  │  │  │  │  │
		//	┠─┼─┼─┼─┼─┼─┼─┼─┤
		//	┃  │  │  │   *2●--------- *1	 *1 : データ線
		//	┠─●─┼─┼─┼ /┼─┼─┼─┤	 *2 : データ点
		//	┃   \  │  │  │/ │  │  │  │
		//	┠─┼\ ┼─┼─ /─┼─┼─┼─┤
		//	┣━┿ \┿━┿  / ━┿━┿━┿━┥	← 目印線
		//	┠─┼─\ ─┼ /┼─┼─┼─┼─┤
		//	┃  │   ●__● │  │  │  │  │
		//	┠─┼─┼─┼─┼─┼─┼─┼─┤	← 補助線
		//	┃  │  │  │  │  │  │  │  │
		//	┠─┼─┼─┼─┼─┼─┼─┼─┤
		//	┃  │  │  │  │  │  │  │  │
		//	┗━┷━┷━┷━┷━┷━┷━┷━┷	← 軸線
		//	原点
		//中心
		var	center = [0,0];
		CanvasObject.supplement_input_xy_data(center, xy);

		this.super = new CanvasObject.shape.private_base(
			  canvas, center		//anchorPoint
			, (name) ? name : this.CLASS_NAME + "_" + ++this.SEQUENCE[0]
		);

		//原点
		var	origin = [center[0]-width/2,center[1]+height/2];

		//--------------------------
		//	データ取り込み
		//--------------------------
		//配列のデータが全て揃っているカラムまでを描画対象とする
		//カラムの最小桁を探す
		var	row=0,col=0;
		if( Array.isArray(data) && data.length > 0 ) {
			for(var	row=1,col=data[0].length;row<data.length;row++) {
				col = Math.min( col, data[row].length );
			}
		}

		if( row > 0 && col > 0 ) {

			//行列を入れ替える
			//	var	data = [
			//		  ['Year'	,'Sales'	,'Expenses'
			//		],['2004'	,1000		,400
			//		],['2005'	,1170		,460
			//		],['2006'	,660		,1120
			//		],['2007'	,1030		,540
			//		]];
			//				↓
			//	this.data_name = [
			//		],[,'Sales','Expenses'
			//		]];
			//	this.axis_x_value_of_scale = [
			//		],[,'2004','2005','2006','2007'
			//		]];
			//	this.data = [
			//		],[,1000,1170,660,1030
			//		],[,400	,460,1120,540
			//		]];
			//min,max 算出
			var	min=null,max=null,val;
			if( col > 1 )	this.data = new Array(col-1);
			for(var	rr=0;rr<col;rr++) {
				if( rr > 0 && row > 1 )	this.data[rr-1] = new Array(row-1);
				for(var	cc=0;cc<row;cc++) {
					if( rr == 0 && cc == 0 ) {
					}else if( cc > 0 && rr == 0 ) {
						//ｘ軸のメモリの値
						this.axis_x_value_of_scale.push(data[cc][rr].toString());
					}else if( cc == 0 && rr > 0 ) {
						//data名
						this.data_name.push(data[cc][rr]);
					}else{
						// data の値
						if( isFloat(data[cc][rr]) ) {
							this.data[rr-1][cc-1] = val = parseFloat(data[cc][rr]);
						}else{
							this.data[rr-1][cc-1] = val = 0;
						}

						if( !max ) {
							min = max = val;
						}else{
							min = Math.min( min, val );
							max = Math.max( max, val );
						}
					}
				}
			}
		}

		//--------------------------
		//	オプション取り込み
		//--------------------------
		//option copy
		if( Array.isArray(option) ) {
			this.option = new Array(option.length);
			for(var	pt=0;pt<option.length;pt++) {
				if( Array.isArray(option[pt]) ) {
					this.option[pt] = [].concat(option[pt]);
				}else{
					this.option[pt] = option[pt];
				}
			}
		}

		//--------------------------
		//	(データ線色)
		//--------------------------
		var	color1 =[[ 50,102,204,1.0]
					,[220, 56, 18,1.0]
					,[255,155,  3,1.0]
					,[ 15,148, 33,1.0]
					,[153,  0,152,1.0]
					,[  1,154,199,1.0]
					,[222, 68,119,1.0]
					,[102,170,  0,1.0]];
		this.setGraphColor(color1);		//set arc.color

		//--------------------------
		//	option (font)
		//--------------------------
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "font" ) {
					if( this.option[pt].length> 1 ) {
						this.font = this.option[pt][1];
					}
					break;
				}
			}
		}
		var	font_sz = parseInt((width+height)*0.015);
		if( font_sz <  8 )	font_sz = 8;
		if( font_sz > 48 )	font_sz = 48;

		//--------------------------
		//	option (範囲)
		//--------------------------
		var	axis_y_range = [min*0.8,max*1.2];	//default
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_y_range" ) {
					if( this.option[pt].length> 1 ) {
						if( isFloat(this.option[pt][1]) ) {
							axis_y_range[0]
								= parseFloat(this.option[pt][1]);
						}
					}
					if( this.option[pt].length> 2 ) {
						if( isFloat(this.option[pt][2]) ) {
							axis_y_range[1]
								= parseFloat(this.option[pt][2]);
						}
					}
					break;
				}
			}
		}

		//--------------------------
		//	台紙
		//--------------------------
		//option (台紙 style)
		var	rectangle_style_color = [0,0,0,0];	//default
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "rectangle_style" ) {
					if( this.option[pt].length> 1 ) {
						if( Array.isArray(this.option[pt][1]) ) {
							rectangle_style_color
								= [].concat(this.option[pt][1]);
						}else{
							rectangle_style_color = this.option[pt][1];
						}
					}
					break;
				}
			}
		}
		//四角を描く
		var	rect = new CanvasObject.shape.paths(canvas
			, CanvasObject.creat_shape.rectangle(center, width, height), null
			,"[rectangle] " + ((name) ? name
			 : this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
			);
		rect.setFillColor(rectangle_style_color);
		rect.setStrokeColor([null,null,null,0]);
		this.super_rectangle_arr.push(rect);

		//--------------------------
		//	横軸
		//--------------------------
		//	option (軸線 style)
		var	axis_x_style_width = 0.5;		//default
		var	axis_x_style_color = [0,0,0,1];	//default
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_x_style" ) {
					if( this.option[pt].length> 1 ) {
						if( isFloat(this.option[pt][1]) ) {
							axis_x_style_width
								= parseFloat(this.option[pt][1]);
						}
					}
					if( this.option[pt].length> 2 ) {
						if( Array.isArray(this.option[pt][2]) ) {
							axis_x_style_color
								= [].concat(this.option[pt][2]);
						}else{
							axis_x_style_color = this.option[pt][2];
						}
					}
					break;
				}
			}
		}
		//	横軸線 描画
		var	line = new CanvasObject.shape.paths(canvas
			, [origin,CanvasObject.vector.add(origin,[width,0])], null
			,"[axis x] " + ((name) ? name
			 : this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
		);
		line.setFillColor([null,null,null,0]);
		line.setStrokeColor(axis_x_style_color);
		line.setLineWidth(axis_x_style_width);
		line.bind(rect, origin, ["mount"]);
		this.super_axis_x_arr.push(line);

		//--------------------------
		//	横軸	(補助線)
		//--------------------------
		//	option (補助分割メモリ)
		var	axis_x_division_scale = 1;	//default
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_x_division_scale" ) {
					if( this.option[pt].length> 1 ) {
						if( isFloat(this.option[pt][1]) ) {
							axis_x_division_scale
								= parseFloat(this.option[pt][1]);
							if( axis_x_division_scale <= 0 ) {
								axis_x_division_scale = 1;
							}
						}
					}
					break;
				}
			}
		}
		//	option (補助線 style)
		var	axis_x_division_style_width = 0.5;			//default
		var	axis_x_division_style_color = [0,0,0,0.0];	//default
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_x_division_style" ) {
					if( this.option[pt].length> 1 ) {
						if( isFloat(this.option[pt][1]) ) {
							axis_x_division_style_width
								= parseFloat(this.option[pt][1]);
						}
					}
					if( this.option[pt].length> 2 ) {
						if( Array.isArray(this.option[pt][2]) ) {
							axis_x_division_style_color
								= [].concat(this.option[pt][2]);
						}else{
							axis_x_division_style_color
								= this.option[pt][2];
						}
					}
					break;
				}
			}
		}
		//	横軸補助線 描画
		var	axis_x_division = this.data[0].length+1;
		var	axis_x_reference_div = width/axis_x_division;
		for(var	idx=0;idx<axis_x_division-1;idx++) {
			if( (idx+1)%axis_x_division_scale )	continue;
			var	line = new CanvasObject.shape.paths(canvas
				, [[origin[0]+(idx+1)*axis_x_reference_div,origin[1]]
				  ,[origin[0]+(idx+1)*axis_x_reference_div,origin[1]-height]]);
			line.setFillColor([null,null,null,0]);
			line.setStrokeColor(axis_x_division_style_color);
			line.setLineWidth(axis_x_division_style_width);
			line.bind(this.super_axis_x_arr[0], origin, ["mount"]);
			this.super_axis_x_reference_arr.push(line);

			var	point1 = CanvasObject.vector.add(origin
								, [(idx+1)*axis_x_reference_div, 10]);
			var	scale_text = new CanvasObject.shape.text( canvas
				, this.axis_x_value_of_scale[idx], point1, 0
				, "[scale string] " + (( this.axis_x_value_of_scale[idx] )
					? this.axis_x_value_of_scale[idx]
					: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
			);
			scale_text.setFont((( font_sz > 24 ) ? "bold " : "" )+ font_sz+"px "+this.font);
			scale_text.bind(line, point1, ["mount"]);
			this.super_scale_text_arr.push(scale_text);
		}

		//--------------------------
		//	縦軸
		//--------------------------
		//	option (軸線 style)
		var	axis_y_style_width = 0.5;			//default
		var	axis_y_style_color = [0,0,0,0.0];	//default
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_y_style" ) {
					if( this.option[pt].length> 1 ) {
						if( isFloat(this.option[pt][1]) ) {
							axis_y_style_width
								= parseFloat(this.option[pt][1]);
						}
					}
					if( this.option[pt].length> 2 ) {
						if( Array.isArray(this.option[pt][2]) ) {
							axis_y_style_color
								= [].concat(this.option[pt][2]);
						}else{
							axis_y_style_color = this.option[pt][2];
						}
					}
					break;
				}
			}
		}
		//	縦軸線 描画
		var	line = new CanvasObject.shape.paths(canvas
			, [origin,CanvasObject.vector.add(origin,[0,-height])], null
			,"[axis y] " + ((name) ? name
			 : this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
		);
		line.setFillColor([null,null,null,0]);
		line.setStrokeColor(axis_y_style_color);
		line.setLineWidth(axis_y_style_width);
		line.bind(rect, origin, ["mount"]);
		this.super_axis_y_arr.push(line);

		//--------------------------
		//	縦軸	(補助線)
		//--------------------------
		//	option (補助分割メモリ)
		var	div = (max + min)/2;
			div = Math.round(div/10)*10;
			div = (div)?div:1;
		var	axis_y_division_scale = (max - min)/div;	//default
			axis_y_division_scale = Math.round(axis_y_division_scale/10)*10;
			axis_y_division_scale = (axis_y_division_scale)?axis_y_division_scale:(max - min);
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_y_division_scale" ) {
					if( this.option[pt].length> 1 ) {
						if( isFloat(this.option[pt][1]) ) {
							axis_y_division_scale
								= parseFloat(this.option[pt][1]);
						}
					}
					break;
				}
			}
		}
		//	option (補助線 style)
		var	axis_y_division_style_width = 0.5;			//default
		var	axis_y_division_style_color = [0,0,0,0.5];	//default
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_y_division_style" ) {
					if( this.option[pt].length> 1 ) {
						if( isFloat(this.option[pt][1]) ) {
							axis_y_division_style_width
								= parseFloat(this.option[pt][1]);
						}
					}
					if( this.option[pt].length> 2 ) {
						if( Array.isArray(this.option[pt][2]) ) {
							axis_y_division_style_color
								= [].concat(this.option[pt][2]);
						}else{
							axis_y_division_style_color
								= this.option[pt][2];
						}
					}
					break;
				}
			}
		}
		//	縦軸補助線 描画
		var	axis_y_division = (axis_y_range[1]-axis_y_range[0])/axis_y_division_scale+1;
		var	axis_y_reference_div = height/axis_y_division;
		for(var	idx=0;idx<axis_y_division;idx++) {
			if(idx<axis_y_division-1) {
				var	line = new CanvasObject.shape.paths(canvas
					, [[origin[0],origin[1]-(idx+1)*axis_y_reference_div]
					  ,[origin[0]+width,origin[1]-(idx+1)*axis_y_reference_div]]);
				line.setFillColor([null,null,null,0]);
				line.setStrokeColor(axis_y_division_style_color);
				line.setLineWidth(axis_y_division_style_width);
				line.bind(this.super_axis_y_arr[0], origin, ["mount"]);
				this.super_axis_y_reference_arr.push(line);
			}

			//ｙ軸のメモリの値
			this.axis_y_value_of_scale.push(Math.round((axis_y_range[0]+axis_y_division_scale*idx)*10)/10);

			var	point1 = CanvasObject.vector.add(origin, [-50,-idx*axis_y_reference_div]);
			var	scale_text = new CanvasObject.shape.text( canvas
				, this.axis_y_value_of_scale[idx].toString(), point1, 0
				, "[scale string] " + (( this.axis_y_value_of_scale[idx] )
					? this.axis_y_value_of_scale[idx]
					: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
			);
			scale_text.setFont((( font_sz > 24 ) ? "bold " : "" )+ font_sz+"px "+this.font);
			scale_text.bind(line, point1, ["mount"]);
			this.super_scale_text_arr.push(scale_text);
		}

		//--------------------------
		//	横軸 目印線
		//--------------------------
		//	option (目印線)
		var	axis_x_guide_line = [];
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_x_guide_line" ) {
					var	guide_line_value = 0;
					var	guide_line_style_width = 0.5;
					var	guide_line_style_color = [0,0,0,1];
					var	it=1;
					if( this.option[pt].length > it ) {
						if( isFloat(this.option[pt][it]) ) {
							guide_line_value = parseFloat(this.option[pt][it]);
						}
						it++;
						if( this.option[pt].length > it ) {
							if( isFloat(this.option[pt][it]) ) {
								guide_line_style_width = parseFloat(this.option[pt][it]);
							}
						}
						it++;
						if( this.option[pt].length > it ) {
							if( Array.isArray(this.option[pt][it]) ) {
								guide_line_style_color = [].concat(this.option[pt][it]);
							}else{
								guide_line_style_color = this.option[pt][it];
							}
						}
						axis_x_guide_line.push({
							 val:guide_line_value
							,width:guide_line_style_width
							,color:guide_line_style_color});
					}
				}
			}
		}
		var	axis_y_scale = height/(axis_y_range[1]-axis_y_range[0]);
		for(var	idx=0;idx<axis_x_guide_line.length;idx++) {
			var	point1 = CanvasObject.vector.add(origin
				, [0    , -(axis_x_guide_line[idx].val-axis_y_range[0])*axis_y_scale]);
			var	point2 = CanvasObject.vector.add(point1, [width, 0]);
			var	line = new CanvasObject.shape.paths( canvas,[point1,point2], null
				,"[axis_x_guide] " + ((name) ? name
				 : this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
			);
			line.setFillColor([null,null,null,0]);
			line.setStrokeColor(axis_x_guide_line[idx].color);
			line.setLineWidth(axis_x_guide_line[idx].width);
			line.bind(rect, origin, ["mount"]);
			this.super_axis_x_guide_arr.push(line);
		}

		//--------------------------
		//	縦軸 目印線
		//--------------------------
		//	option (目印線)
		var	axis_y_guide_line = [];
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_y_guide_line" ) {
					var	guide_line_value = 0;
					var	guide_line_style_width = 0.5;
					var	guide_line_style_color = [0,0,0,1];
					var	it=1;
					if( this.option[pt].length > it ) {
						if( isFloat(this.option[pt][it]) ) {
							guide_line_value = parseFloat(this.option[pt][it]);
						}
						it++;
						if( this.option[pt].length > it ) {
							if( isFloat(this.option[pt][it]) ) {
								guide_line_style_width = parseFloat(this.option[pt][it]);
							}
						}
						it++;
						if( this.option[pt].length > it ) {
							if( Array.isArray(this.option[pt][it]) ) {
								guide_line_style_color = [].concat(this.option[pt][it]);
							}else{
								guide_line_style_color = this.option[pt][it];
							}
						}
						axis_y_guide_line.push({
							 val:guide_line_value
							,width:guide_line_style_width
							,color:guide_line_style_color});
					}
				}
			}
		}

		var	axis_x_scale = width/axis_x_division;
		for(var	idx=0;idx<axis_y_guide_line.length;idx++) {
			var	point1 = CanvasObject.vector.add(origin
				, [axis_x_scale*(axis_y_guide_line[idx].val), 0]);
			var	point2 = CanvasObject.vector.add(point1, [0, -height]);
			var	line = new CanvasObject.shape.paths( canvas,[point1,point2], null
				,"[axis_x_guide] " + ((name) ? name
				 : this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
			);
			line.setFillColor([null,null,null,0]);
			line.setStrokeColor(axis_y_guide_line[idx].color);
			line.setLineWidth(axis_y_guide_line[idx].width);
			line.bind(rect, origin, ["mount"]);
			this.super_axis_x_guide_arr.push(line);
		}

		//--------------------------
		//	データ
		//--------------------------
		for(var	dt=0;dt<this.data.length;dt++) {
			var	line_arr = [];
			var	circle_arr = [];
			for(var	it=0;it<this.data[dt].length;it++) {
				var	point1 = CanvasObject.vector.add(origin, [axis_x_scale*(it+1), -(this.data[dt][it  ]-axis_y_range[0])*axis_y_scale]);
				if( it<this.data[dt].length-1 ) {
					var	point2 = CanvasObject.vector.add(origin, [axis_x_scale*(it+2), -(this.data[dt][it+1]-axis_y_range[0])*axis_y_scale]);
					var	line = new CanvasObject.shape.paths( canvas, CanvasObject.creat_shape.line( point1, point2, font_sz/5), null
						,"[data line] " + ((name) ? name
						 : this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
					);
					line.setFillColor(this.color[dt%this.color.length]);
					line.setStrokeColor([null,null,null,0]);
					line.bind(rect, origin, ["mount"]);
					line_arr.push(line);
				}
				var	circle = new CanvasObject.shape.paths( canvas, CanvasObject.creat_shape.arc( point1, font_sz/2 )
					,"[data circle] " + ((name) ? name
					 : this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
				);
				circle.setFillColor(this.color[dt%this.color.length]);
				circle.setFillColor([null,null,null,0]);
				circle.setStrokeColor([null,null,null,0]);
				circle.bind(rect, origin, ["mount"]);
				circle_arr.push(circle);
			}
			this.super_data_line_arr_arr.push(line_arr);
			this.super_data_circle_arr_arr.push(circle_arr);
		}

		//--------------------------
		//	option (凡例)
		//--------------------------
		var	legend = true;
		var	legend_no_arr = [ "off","false","null","0" ];
		if( Array.isArray(this.option) ) {
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "legend" ) {
					legend = false;
					if( this.option[pt].length> 1 ) {
						if( legend_no_arr.indexOf( this.option[pt][1].toString().toLowerCase() ) >= 0 ) {
							legend = false;
						}else{
							legend = true;
						}
					}
					break;
				}
			}
		}
		if( legend ) {
			//[Explanation of the figure]
			var	dx=0,dy=0;
			var	rait=[1.2,1.0];
			for(var	dt=0;dt<this.data_name.length;dt++) {
				//四角の大きさを12x12とする
				var	rect = new CanvasObject.shape.paths(canvas
					, CanvasObject.creat_shape.rectangle(
						[dx+center[0]+width/2*rait[0]+12/2
						,dy+center[1]-height/2*rait[1]+12/2]
						, 12, 12 )
				);
				//四角の色は扇の色に合わせる
				rect.setFillColor(this.color[dt%this.color.length]);
				rect.setStrokeColor([null,null,null,0]);
				rect.bind(line, origin, ["mount"]);
				this.super_rect_arr.push(rect);

				//string
				//四角の脇の文言のフォントの大きさを12とする
				var	font = "12px "+this.font;
				var	msg_sz = CanvasObject.shape.message_size(
					this.super.getContext(), this.data_name[dt], font);
				var	text = new CanvasObject.shape.text( canvas
					, this.data_name[dt], [0,0], 0
					, "[Explanation string] " + ((this.data_name[dt])
						? this.data_name[dt]
						: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
				);
				text.bind(rect,[dx+center[0]+width/2*rait[0]+msg_sz.width/2+24
					, dy+center[1]-height/2*rait[1]+4], ["mount"]);
				text.setFont(font);
				this.super_rect_text_arr.push(text);
				dy+=12+0.06*height/2;
			}
		}

		//--------------------------
		//	option (タイトル)
		//--------------------------
		//title
		if( Array.isArray(this.option) ) {
			//タイトル行数
			var	title_arr = [];
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "title" ) {
					title_arr.push( this.option[pt][1] );
				}
			}
			var	title_str = title_arr.join("\n");
			if( title_str.length ) {
				//タイトル行の高さ算出
				var	font_sz = parseInt(width*0.03);
				if( font_sz < 12 )	font_sz = 12;
				if( font_sz > 48 )	font_sz = 48;
				var	font = (( width/2*0.03 > 12 ) ? "bold " : "" )
				+ font_sz+"px "+this.font;
				var	title_sz = CanvasObject.shape.text_size(this.getContext()
					, "title", font);

				var	title = new CanvasObject.shape.text( canvas
					, title_str, [0,0], 0
					, "[title string] " + (( title_str[0] )
						? title_str[0]
						: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
				);
				title.bind(this.super_rectangle_arr[0]
					, CanvasObject.vector.add( center
						, [0,-height*0.5-title_sz.height*0.5-font_sz*3] )
					, ["mount"]);
				title.setFont(font);
				title.effect("inset");
				this.super_title_arr.push(title);
			}
		}

		//--------------------------
		//	option (軸タイトル)
		//--------------------------
		//axis_x_title
		if( Array.isArray(this.option) ) {
			//タイトル行数
			var	title_arr = [];
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_x_title" ) {
					title_arr.push( this.option[pt][1] );
				}
			}
			var	title_str = title_arr.join("\n");
			if( title_str.length ) {
				//タイトル行の高さ算出
				var	font_sz = parseInt(width*0.03);
				if( font_sz < 12 )	font_sz = 12;
				if( font_sz > 48 )	font_sz = 48;
				var	font = (( width/2*0.03 > 12 ) ? "bold " : "" )
				+ font_sz+"px "+this.font;
				var	title_sz = CanvasObject.shape.text_size(this.getContext(), "title", font);

				var	title = new CanvasObject.shape.text( canvas
					, title_str, [0,0], 0
					, "[axis x title string] " + (( title_arr[0])
						? title_arr[0]
						: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
				);
				title.bind(this.super_rectangle_arr[0]
					, CanvasObject.vector.add( center
						, [0, height*0.5+title_sz.height*0.5+font_sz*3] )
					, ["mount"]);
				title.setFont(font);
				title.effect("inset");
				this.super_axis_x_title_arr.push(title);
			}
		}

		//axis_y_title
		if( Array.isArray(this.option) ) {
			//タイトル行数
			var	title_arr = [];
			for(var	pt=0;pt<this.option.length;pt++ ) {
				if( Array.isArray(this.option[pt]) &&
					this.option[pt][0] == "axis_y_title" ) {
					title_arr.push( this.option[pt][1] );
				}
			}
			var	title_str = title_arr.join("\n");
			if( title_str.length ) {
				//タイトル行の高さ算出
				var	font_sz = parseInt(width*0.03);
				if( font_sz < 12 )	font_sz = 12;
				if( font_sz > 48 )	font_sz = 48;
				var	font = (( width/2*0.03 > 12 ) ? "bold " : "" )
				+ font_sz+"px "+this.font;
				var	title_sz = CanvasObject.shape.text_size(this.getContext(), "title", font);

				var	title = new CanvasObject.shape.text( canvas
					, title_str, [0,0], 0
					, "[axis y title string] " + (( title_arr[0])
						? title_arr[0]
						: this.CLASS_NAME + "_" + ++this.SEQUENCE[0])
				);
				title.bind(this.super_rectangle_arr[0]
					, CanvasObject.vector.add( center
						, [-50-width*0.5-title_sz.height*0.5-font_sz*3,0] )
					, ["mount"]);
				title.setRotate(-90);
				title.setFont(font);
				title.effect("inset");
				this.super_axis_y_title_arr.push(title);
			}
		}

		var	line_arr = [];
		for(var	dt=0;dt<this.super_data_line_arr_arr.length;dt++) {
			line_arr = line_arr.concat(this.super_data_line_arr_arr[dt]);
		}
		var	circle_arr = [];
		for(var	dt=0;dt<this.super_data_circle_arr_arr.length;dt++) {
			circle_arr = circle_arr.concat(this.super_data_circle_arr_arr[dt]);
		}
		this.object_arr = this.object_arr.concat(
							 this.super_rectangle_arr
							,this.super_title_arr
							,this.super_axis_x_arr
							,this.super_axis_y_arr
							,this.super_axis_x_reference_arr
							,this.super_axis_y_reference_arr
							,this.super_scale_text_arr
							,this.super_axis_x_guide_arr
							,this.super_axis_y_guide_arr
							,this.super_axis_x_title_arr
							,this.super_axis_y_title_arr
							,line_arr
							,circle_arr
							,this.super_rect_arr
							,this.super_rect_text_arr
						);
		//layer_z の大きさでソート
		this.object_arr.sort(
			function(a,b){
				if( a.getLayer() > b.getLayer() )	return  1;
				else								return -1;
			}
		);

		//event 処理
		var	mouseMove_func = function( event, this_, user_data) {
			var	blowoffPoint
			= CanvasObject.event.mouseCoords(event, this_.getCanvasElement());
			var	click
			= CanvasObject.event.isPointInPolygon(blowoffPoint, this_);

			//<div>削除
			mouseOut_func( event, this_, user_data);

			if(!click)	return;

			this_.setFillColor([null,null,null,1]);		//円 表示

			//<div>生成
			var	div = document.createElement("div");
			document.body.appendChild(div);

			var	message = user_data.data[0]+"\n"
					+ Number(user_data.data[1]).commify();
			var	meg_sz = CanvasObject.shape.message_size(canvas.getContext()
				, message, "16px sans-serif");
			var	f_w=meg_sz.width+80;
			var	f_h=meg_sz.height+60;
			var	f_x=blowoffPoint[0];
			var	f_y=blowoffPoint[1]-f_h;
			var	f_style = ""
//						+ "background-color:"
//						+ CanvasObject.rgba_style([200,0,100,0.1])+";"
						+ "position: absolute;"
						+ "top: "+f_y+"px;"
						+ "left: "+f_x+"px;"
						+ "width: "+f_w+"px;"
						+ "height: "+f_h+"px;"
						+ "margin: 0px;"
						+ "padding: 0px;";
			div.setAttribute("style", f_style);
			//<canvas>生成
			var	balloon_canvas_elm = document.createElement("canvas");
			this_.balloon_canvas_elm = balloon_canvas_elm;

			div.appendChild(balloon_canvas_elm);
			balloon_canvas_elm.width
				= balloon_canvas_elm.parentNode.clientWidth;
			balloon_canvas_elm.height
				= balloon_canvas_elm.parentNode.clientHeight;

			var	balloon_canvas = new CanvasObject.canvas(balloon_canvas_elm);

			//TextBox 描画
			var	option = [["font", "sans-serif" ]
						 ,["font_size", 16]
						 ,["margin", 20,10,20,30]
						];
			var	obj = new CanvasObject.graph.TextBox(balloon_canvas, null
				, [f_w*0.5,f_h*0.8*0.5], message, 20,  option);
			obj.setFillColor([255,255,255,1]);
			obj.setStrokeColor(this_.getFillColor());
			obj.setFontColor([0,0,0,1]);
			balloon_canvas.refresh();
		};
		var	mouseOut_func = function ( event, this_, user_data){
			this_.setFillColor([null,null,null,0]);		//円 非表示
			if( this_.balloon_canvas_elm ) {
			//<div>削除
				var	div = this_.balloon_canvas_elm.parentNode;
				this_.balloon_canvas_elm.parentNode.removeChild(
					this_.balloon_canvas_elm);
				this_.balloon_canvas_elm = null;
				document.body.removeChild(div);
			}
		};
		var	click_off = function( event, this_, user_data) {
			this_.click=false;
			for(var	idx=0;idx<user_data.line_arr.length;idx++ ) {
				var	line = user_data.line_arr[idx];
				line.setStrokeColor(user_data.stroke_color);
				line.setLineWidth(user_data.line_width);
			}
		};
		var	click_func = function( event, this_, user_data) {
			var	coords
			= CanvasObject.event.mouseCoords(event, this_.getCanvasElement());

			click_off( event, this_, user_data);

			var	click = false;
			for(var	idx=0;idx<user_data.line_arr.length;idx++ ) {
				var	line = user_data.line_arr[idx];

				click = CanvasObject.event.isPointInPolygon(coords, line);
				if( click )	break;

			}
			if(!click)	return;

			this_.click=true;

			for(var	idx=0;idx<user_data.line_arr.length;idx++ ) {
				var	line = user_data.line_arr[idx];
				var	fillColor = line.getFillColor();
				if( Array.isArray(fillColor)) {
					line.setStrokeColor([
						 fillColor[0]+(255-fillColor[0])*0.5
						,fillColor[1]+(255-fillColor[1])*0.5
						,fillColor[2]+(255-fillColor[2])*0.5
						,1]);
				}else{
					line.setStrokeColor(fillColor);
				}
				line.setLineWidth(user_data.line_width*3);
				line.setStrokeColor([null,null,null,1]);
			}
		};
		var	mouseWheel_func = function( event, this_, user_data) {
			var	delta = event.deltaY ? -(event.deltaY) :
					event.wheelDelta ? event.wheelDelta : -(event.detail);
			user_data.scaleMagnification_x+=delta*0.0005;
			user_data.scaleMagnification_y+=delta*0.0005;
			user_data.this.setScale(user_data.scaleMagnification_x
				, user_data.scaleMagnification_y);
		}
		var	line_arr = [];
		var	circle_arr = [];
		for(var	dt=0;dt<this.super_data_circle_arr_arr.length;dt++) {
			line_arr = this.super_data_line_arr_arr[dt];
			circle_arr = this.super_data_circle_arr_arr[dt];
			for(var	idx=0;idx<circle_arr.length;idx++) {
				circle_arr[idx].balloon_canvas_elm = null;
				CanvasObject.event.addEventListener( 'mousemove'
					, circle_arr[idx], mouseMove_func, {
					 this:this
					,data:[this.data_name[dt], this.data[dt][idx]]	//吹き出しデータ
				});
				CanvasObject.event.addEventListener( 'mouseout'
					, circle_arr[idx], mouseOut_func , {
					 this:this
				});
				if(idx<circle_arr.length-1) {
					CanvasObject.event.addEventListener( 'click'
						, line_arr[idx], click_func     , {
						 this:this
						,line_arr:line_arr
							//戻すときに使う元の枠線の色
						,stroke_color:line_arr[idx].getStrokeColor()
							//戻すときに使う元の枠線の幅
						,line_width:line_arr[idx].getLineWidth()
						,data:[this.data_name[dt], this.data[dt][idx]]	//吹き出しデータ
					});
				}
				CanvasObject.event.addEventListener( 'mousewheel'
					, circle_arr[idx], mouseWheel_func, {
					 this:this
					,scaleMagnification_x:1
					,scaleMagnification_y:1
				});
			}
		}

	},
	//-------------------------------------------------------------------------
	/*(01)*/	getCanvas				: function()		{return this.super.getCanvas();},
	/*(02)*/	getCanvasElement		: function()		{return this.super.getCanvasElement();},
	/*(03)*/	getContext				: function()		{return this.super.getContext();},
	/*(04)*/	push					: function(o)		{return this;},	//non-use
	/*(05)*/	pop						: function(o)		{return this;},	//non-use
	/*(06)*/	getName					: function()		{return	this.super.getName();},
	/*(07)*/	setStrokeColor			: function(rgba)	{
					this.super.setStrokeColor(rgba);
					for(var	dt=0;dt<this.super_data_line_arr_arr.length;dt++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[dt].length;ln++) {
							this.super_data_line_arr_arr[dt][ln].setStrokeColor(rgba);
						}
					}
					return this;
				},
	/*(08)*/	getStrokeColor			: function()		{return	this.super.getStrokeColor();},
	/*(09)*/	setFillColor			: function(rgba)	{
					this.super.setFillColor(rgba);
					return this;
				},
	/*(10)*/	getFillColor			: function()		{return	this.super.getFillColor();},
	/*(11)*/	setFillPattern			: function(i,r)		{		this.super.setFillPattern(i,r);		return this;},
	/*(12)*/	setShadowColor			: function(rgba)	{
					this.super.setShadowColor(rgba);
					for(var	idx=0;idx<this.super_data_line_arr_arr.length;idx++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[idx].length;ln++) {
							this.super_data_line_arr_arr[idx][ln].setShadowColor(rgba);
						}
					}
					return this;
				},
	/*(12)*/	getShadowColor			: function()		{return this.super.getShadowColor();},
	/*(13)*/	setShadowOffset			: function(x,y)		{
					this.super.setShadowOffset(x,y);
					for(var	idx=0;idx<this.super_data_line_arr_arr.length;idx++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[idx].length;ln++) {
							this.super_data_line_arr_arr[idx][ln].setShadowOffset(x,y);
						}
					}
					return this;
				},
	/*(13)*/	getShadowOffset			: function()		{return this.super.getShadowOffset();},
	/*(14)*/	setShadowBlur			: function(b)		{
					this.super.setShadowBlur(b);
					for(var	idx=0;idx<this.super_data_line_arr_arr.length;idx++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[idx].length;ln++) {
							this.super_data_line_arr_arr[idx][ln].setShadowBlur(b);
						}
					}
					return this;
				},
	/*(14)*/	getShadowBlur			: function()		{return	this.super.getShadowBlur();},
	/*(15)*/	setCompositeOperation	: function(co)		{		this.super.setCompositeOperation(co);return this;},
	/*(16)*/	setLineWidth			: function(w)		{
					this.super.setLineWidth(w);
					for(var	idx=0;idx<this.super_data_line_arr_arr.length;idx++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[idx].length;ln++) {
							this.super_data_line_arr_arr[idx][ln].setLineWidth(w);
						}
					}
					return this;
				},
	/*(17)*/	getLineWidth			: function()		{return this.super.getLineWidth();},
	/*(18)*/	setLineCap				: function(c)		{
					this.super.setLineCap(c);
					for(var	idx=0;idx<this.super_data_line_arr_arr.length;idx++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[idx].length;ln++) {
							this.super_data_line_arr_arr[idx][ln].setLineCap(c);
						}
					}
					return this;
				},
	/*(19)*/	setLineJoin				: function(j)		{
					this.super.setLineJoin(j);
					for(var	idx=0;idx<this.super_data_line_arr_arr.length;idx++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[idx].length;ln++) {
							this.super_data_line_arr_arr[idx][ln].setLineJoin(j);
						}
					}
					return this;
				},
	/*(20)*/	setMiterLimit			: function(m)		{
					this.super.setMiterLimit(m);
					for(var	idx=0;idx<this.super_data_line_arr_arr.length;idx++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[idx].length;ln++) {
							this.super_data_line_arr_arr[idx][ln].setMiterLimit(m);
						}
					}
					return this;
				},
	/*(21)*/	setFont					: function(f)		{
					this.super.setFont(f);
					for(var	idx=0;idx<this.super_scale_text_arr.length;idx++) {
						this.super_scale_text_arr[idx].setFont(f);
					}
					return this;
				},
	/*(22)*/	setTextAlign			: function(al)		{
					this.super.setTextAlign(al);
					for(var	idx=0;idx<this.super_scale_text_arr.length;idx++) {
						this.super_scale_text_arr[idx].setTextAlign(al);
					}
					return this;
				},
	/*(23)*/	setTextBaseline			: function(bl)		{
					this.super.setTextBaseline(bl);
					for(var	idx=0;idx<this.super_scale_text_arr.length;idx++) {
						this.super_scale_text_arr[idx].setTextBaseline(bl);
					}
					return this;
				},
	/*(24)*/	setLayer				: function(z)		{
					//使用している object のlayer 値を全て更新する
					var	layer_bf = this.getLayer();
					this.super.setLayer(z);
					var	layer_af = this.getLayer();
					var	layer_add = layer_af - layer_bf;
					for(var	idx=0;idx<this.object_arr.length;idx++) {
						var	layer = this.object_arr[idx].getLayer();
						this.object_arr[idx].setLayer(layer+layer_add);
					}
					return this;
				},
	/*(25)*/	getLayer				: function()		{return	this.super.getLayer();},
	/*(26)*/	setScale				: function(x,y)		{
					this.super.setScale(x,y);
					this.super_rectangle_arr[0].setScale(x,y);
					return this;
				},
	/*(27)*/	getScale				: function()		{return	this.super.getScale();},
	/*(28)*/	setRotate				: function(a)		{
					this.super.setRotate(a);
					this.super_rectangle_arr[0].setRotate(a);
					return this;
				},
	/*(29)*/	getRotate				: function()		{return	this.super.getRotate();},
	/*(30)*/	setAnchorPoint			: function(xy)		{		this.super.setAnchorPoint(xy);		return this;},
	/*(31)*/	getAnchorPoint			: function()		{return	this.super.getAnchorPoint();},
	/*(32)*/	setTranslate		: function(xy)		{
					this.super.setTranslate(xy);
					this.super_rectangle_arr[0].setTranslate(xy);
					return this;
				},
	/*(33)*/	private_bind_link		: function(xy,o,p)	{return	this;},
	/*(34)*/	bind					: function(o,xy,p)	{return	this;},
	/*(35)*/	getxywh					: function()		{
					var	x1=0,y1=0,x2=0,y2=0,gx=0,gy=0;
					if( this.object_arr.length > 0 ) {
						var	ss = this.object_arr[0].getxywh();
						x1 = ss.x1;
						y1 = ss.y1;
						x2 = ss.x2;
						y2 = ss.y2;
						for(var	idx=1;idx<this.object_arr.length;idx++) {
							ss = this.object_arr[idx].getxywh();
							x1 = Math.min(x1,ss.x1);
							y1 = Math.min(y1,ss.y1);
							x2 = Math.max(x2,ss.x2);
							y2 = Math.max(y2,ss.y2);
						}
					}
					var	anchorPoint = this.getAnchorPoint();
					return {x1:x1,y1:y1,x2:x2,y2:y2
							,gx:anchorPoint[0],gy:anchorPoint[1]
							,width:x2-x1,height:y2-y1};
				},
	/*(36)*/	draw					: function()		{return	this;},
	//-------------------------------------------------------------------------
				setGraphColor			: function(color_arr)	{
					this.color = new Array(color_arr.length);
					for(var	idx=0;idx<color_arr.length;idx++) {
						this.color[idx]
						= CanvasObject.supplement_input_rgba_data(
							this.color[idx], color_arr[idx]);
					}
					for(var	dt=0;dt<this.super_data_line_arr_arr.length;dt++) {
						for(var	ln=0;ln<this.super_data_line_arr_arr[dt].length;ln++) {
							this.super_data_line_arr_arr[dt][ln].setFillColor(
								this.color[dt%this.color.length]);
						}
					}
					return this;
				},
	SEQUENCE:[0],
	CLASS_NAME: "CanvasObject.graph.LineChart"
});
CanvasObject.graph.LineChart.prototype.toString = function () {
	var	s = this.getxywh();
	var	str  = this.super + "\n";
		str += "class name ["+this.CLASS_NAME+"]" + "\n";
		str += "opposite vertices ("+Math.floor(s.x1)
								+", "+Math.floor(s.y1)
							+")⇔("+Math.floor(s.x2)+", "
				+Math.floor(s.y2)+")" + "\n";
		str += "            width  "+Math.floor(s.width)
						+"  height "+Math.floor(s.height);
	return	str;
}
