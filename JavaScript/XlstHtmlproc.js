'use strict';
/* ======================================================================
	XlstHtml/processor.js
   ====================================================================== */
XlstHtml.proc = XlstHtml.Class({
	xml_file:'',
	xml:null,
	xsl_file:'',
	xsl:null,
	xsltProcessor:null,
	funcArray:null,

	__creatXsltProcessor : function () {
		var xsltProcessor;
		if (typeof XSLTProcessor !== 'undefined') {
			// FireFox, Google Chrome
			var xsltProcessor = new XSLTProcessor();
			xsltProcessor.importStylesheet(this.xsl);
		} else {
			var xslTemp = new ActiveXObject('Msxml2.XslTemplate.6.0');
			xslTemp.stylesheet = this.xsl;
			xsltProcessor = xslTemp.createProcessor();
			xsltProcessor.input = this.xml;
		}
		this.xsltProcessor = xsltProcessor;
	},
	__done : function () {
		while(this.funcArray.length){
			var	f = this.funcArray.shift();
			try{
				f.func(this, f.param);
			}catch(e){
				console.log("XlstHtml[__done] : warning : user function error : " + e);
			}
		}
	},
	ready : function () {
		var	isReady = (this.xml != null && this.xsl != null);
		if(isReady) {
			// xml, xsl 共に取得できたら、
			// 早速 実行待ちの関数を実行する
			this.__done();
		}
		return isReady;
	},
	initialize: function(xml_file, xsl_file) {
		this.funcArray = [];
		// 真っ先に XSLTProcessor を生成する関数を登録
		this.done(this.__creatXsltProcessor.bind(this));
		// そのあと、xml, xsl の取得を実行する
		httpRequest(null, 'GET', xml_file, {responseType:null, async:true}, function ( xhr, url ) {
			this.xml_file = url;
			this.xml = xhr.responseXML;
			this.ready();
		}.bind(this));
		httpRequest(null, 'GET', xsl_file, {responseType:null, async:true}, function ( xhr, url ) {
			this.xsl_file = url;
			this.xsl = xhr.responseXML;
			this.ready();
		}.bind(this));
	},
	done : function (func, param) {
		// done() は実行の意味を持つfunctiuonだが、
		// xml, xsl 共に取得できるまで実行できないので
		// ここでは実行待ちとし関数を登録するだけになる。
		// 実際の実行は __done() で行う。
		if(Object.prototype.toString.call(func).slice(8, -1) == 'Function') {
			this.funcArray.push({func:func, param:param});
		}
		this.ready();
	},
	parameter : function (key, value) {
		if(!this.ready()) return;
		if (typeof XSLTProcessor !== 'undefined') {
			// FireFox, Google Chrome
			this.xsltProcessor.setParameter("", key, value);
		}else{
			this.xsltProcessor.addParameter(key, value);
		}
	},
	get : function () {
		if(!this.ready()) return;
		var	output;
		if (typeof XSLTProcessor !== 'undefined') {
			// FireFox, Google Chrome
			output = this.xsltProcessor.transformToFragment(this.xml, document);
		}else{
			this.xsltProcessor.transform();
			output = this.xsltProcessor.output;
		}
		return output;
	},
	disp : function (element) {
		if(!this.ready()) return;
		if (typeof XSLTProcessor !== 'undefined') {
			// FireFox, Google Chrome
			element.innerHTML = "";
			element.appendChild(this.get());
		}else{
			element.innerHTML = this.get();
		}
	},
	OBJECT_NAME: "XlstHtml"
});
