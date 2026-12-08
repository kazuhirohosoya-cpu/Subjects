'use strict';
var	Calendar = {
	VERSION_NUMBER: "Release 1.0.1",
};
Calendar.Class = function() {
	var	len = arguments.length;
	var	P = arguments[0];
	var	F = arguments[len-1];

	var	C = typeof F.initialize == "function" ?
		F.initialize :
		function(){ P.prototype.initialize.apply(this, arguments); };

	if (len > 1) {
		var	newArgs = [C, P].concat(
				Array.prototype.slice.call(arguments).slice(1, len-1), F);
		Calendar.inherit.apply(null, newArgs);
	} else {
		C.prototype = F;
	}
	return C;
};

/**
 * Function: Calendar.inherit
 *
 * Parameters:
 * C - {Object} 継承したクラス
 * P - {Object} スーパークラスから継承します
 *
 * 必須CとPのパラメータに加えて、任意の数のオブジェクトを
 * 渡すことで、Cを拡張できます。
 */
Calendar.inherit = function(C, P) {
	var	F = function() {};
	F.prototype = P.prototype;
	C.prototype = new F;
	var	i, l, o;
	for(i=2, l=arguments.length; i<l; i++) {
		o = arguments[i];
		if(typeof o === "function") {
			o = o.prototype;
		}
		Calendar.Util.extend(C.prototype, o);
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
Calendar.Util = Calendar.Util || {};
Calendar.Util.extend = function(destination, source) {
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

/* ======================================================================
	Calendar/Julian.js
   ====================================================================== */
Calendar.Julian = {
	//-------------------------------------------------------------------------
	//	Calendar.Julian はグレゴリウス暦、ユリウス日を扱う function
	//-------------------------------------------------------------------------

	//-------------------------------------------------------------------------
	//
	//	名称	ユリウス日算出
	//			西暦年月日.時分秒 → ユリウス日(Julian Day Number)
	//	書式	julianday (西暦年)  (月<1-12>) (日<1-31>) (時<0-23>) (分<0-59>)
	//																 (秒<0-59>)
	//	機能	year年month月day日の正午から始まるユリウス日(Julian Day Number)
	//			を返します。負は紀元前を表します。
	//			入力が1582年10月15日からはグレゴリオ暦と認識し、1582年10月4日
	//			まではユリウス暦と認識します。歴史上空白の1582年10月5日～1582年
	//			10月14日を入力した場合は、はユリウス暦として扱います。
	//			(西暦年)は
	//			ADの場合、そのままの年を入力します。
	//			BCの場合、紀元前4713年は -4713を入力します。
	//			0年は存在しないため、エラーとなります。
	//			少数は時間を表します。0.5は12時間です。
	//			年,月,日,時,分,秒を全て省略した場合は、現在時刻のユリウス日を
	//			算出します。
	//
	//			julianday() は UTCです。JSTで操作するには以下のようにします。
	//			julianday(yyyy,mm,dd,12) → julianday(yyyy,mm,dd,(12+9))
	//			julianday(yyyy,mm,dd) → julianday(yyyy,mm,dd)+(9/24);
	//
	//			解説の参考は
	//			http://www.rikanenpyo.jp/kaisetsu/koyomi/koyomi_011.html
	//			http://homepage1.nifty.com/manome/astrology/julian.html
	//			プログラムの参考は
	//			ニューメリカルレシピ・イン・シー
	//								日本語版―C言語による数値計算のレシピ
	//
	//			以下に西暦の年月日と修正ユリウス日との換算式を示す。
	//			【フリーゲルの公式】
	//				「修正ユリウス日」 = floor( 365.25y )
	//			                       + floor( y / 400 )
	//			                       - floor( y / 100 )
	//			                       + floor( 30.59 ( m - 2 ) )
	//			                       + d
	//			                       - 678912
	//
	//			今、私達が使っている暦は太陽暦(グレゴリオ暦)です。しかし、太陰
	//			暦(月の満ち欠けを基準にした暦)を使っている国や、日本でも明治5年
	//			までは太陰太陽暦を使っていました。このように国々や時代によって
	//			、異なったさまざまな暦が使用されていると、同じ日付でも暦によっ
	//			て別の日を指していることがあります。このような混乱を防止する目
	//			的や長い年月にわたる日数の計算を容易にするためにスカリゲルは
	//			1629年にユリウス日(Julian Date:JD)を考えました。
	//
	//			ユリウス日(ユリウス通日)とは紀元前4713年1月1日からの連続した通
	//			し番号の日数です。この紀元前4713年などというとんでもない日付が
	//			出てきたのは、インジェクション周期15年、メトン周期19年、ユリウ
	//			ス暦の週日の回帰28年の３つの周期が同時に始まる日を過去に遡って
	//			求めた為である。この場合、実際にユリウス暦が運用され始めたのは
	//			A.D.5年であるが、それ以前についてもユリウス暦が行われていたと
	//			みなして逆算するのである。
	//
	//			ユリウス日(ユリウス通日)とは紀元前4713年1月1日からの連続した通
	//			し番号の日数です。通常の暦には不連続な部分があるので、ユリウス
	//			日のように連続性を保った絶対的な日付があると便利です。
	//			正確にいうと、ユリウス日の起算開始日は紀元前4713年1月1日からで
	//			すが、起算開始の時刻は同日の0時からでなく12時からなのです。
	//			そこで起算開始の紀元前4713年1月1日正午がユリウス日の0.0日になり
	//			ます。同日の夜の12時(24時)はユリウス日の0.5日です。翌日の正午は
	//			ユリウス日の1.0日です。使用している時刻は世界時を使っています。
	//			なお、ユリウス日の換算においては、紀元元年の前年を0年としている
	//			ため、これを紀元前1年とする方法とは1年ずつの差異があることに注
	//			意しなければならない（例えば－4712年は紀元前4713年である）。
	//			(1)	暦の最初の不連続性は紀元前の年号と紀元後の年号です。
	//				紀元前4713年は-4713年になりません。紀元前(BC)4713年は、西暦
	//				(整数列)換算で-4712年になります。西暦(AD)を考えたころヨーロ
	//				ッパにはゼロの概念が無かったからです。....,3BC,2BC,1BC,1AD,
	//				2AD,3AD,.....のように不連続になっています。そこで、
	//									AD = 1 - BC
	//			(2)	次の不連続性は、ユリウス暦(ユリウス日とは関係ない)からグレ
	//				ゴリオ暦に変更したときの後遺症です。どのように変更したかと
	//				いうと1582年10月4日の翌日を5日でなく15日にしたのです。1582
	//				年10月の日付の順番を 1, 2, 3, 4, 15, 16, 17, .....のように
	//				不連続なものにしたのです。ただし、曜日は連続しています。
	//			ユリウス日を対応づければ、この不連続性は解消します。1582年10月
	//			4日のユリウス日は2299160日です。そして1582年10月15日のユリウス
	//			日は2299161日です。
	//			現在ではユリウス日(Julian Day; JD)の数値が大きすぎるので、ユリ
	//			ウス日から2400000日と半日(12時間)を引いた準(修整)ユリウス日
	//			(Modified Julian Day; MJD)をつかうことがあります。準ユリウス日
	//			(MJD)とユリウス日(JD)の関係は次のようになります。
	//							MJD ＝ JD － 2400000.5
	//			準ユリウス日の0.0日は、1858年11月17日0時になります。つまり、準
	//			ユリウス日の起算開始日は1858年11月17日で、起算開始時刻はその日
	//			の0時(世界時)です。ユリウス日にする場合は、2400000.5を足せばよ
	//			いのです。グレゴリオ暦採用以前のユリウス暦の年月日を準ユリウス
	//			日に変換するのは簡単ですが、れいのBCとADの不連続性のため次のよ
	//			うな二通りになります。
	//			紀元前(BC； y < 0)のとき、
	//				MJD = int[365.25 * y] + int[30.59 * (m - 2)] + d - 678915
	//
	//			紀元後(AD； y = 0 および　y > 0）のとき
	//				MJD = int[365.25 * y] + int[30.59 * (m - 2)] + d - 678914
	//
	//-------------------------------------------------------------------------
	julianday : function (year, month, day, hour, min, sec) {

		var	today = new Date();
		if (  year == undefined &&
			 month == undefined &&
			   day == undefined &&
			  hour == undefined &&
			   min == undefined &&
			   sec == undefined  )	{
		//全て省略されている場合、現在時刻を使う
			  year =  today.getUTCFullYear();
			 month =  today.getUTCMonth()+1;
			   day =  today.getUTCDate();
			  hour =  today.getUTCHours();
			   min =  today.getUTCMinutes();
			   sec =  today.getUTCSeconds();
		}
		if ( year == undefined )
			 year =  today.getUTCFullYear();
		if (month == undefined )
			month =  1;
		if (  day == undefined )
			  day =  1;
		if ( hour == undefined )
			 hour =  12;	//起算開始は12時からのため
		if (  min == undefined )
			  min =  0;
		if (  sec == undefined )
			  sec =  0;

		var	jyear=year;
		if(jyear == 0){
			console.log("[Calendar.Julian.julianday] error : parameter #1 year="+ year);
			return (-2147483647);
		}

		//(1)BCとADの不連続性(..,3BC,2BC,1BC,1AD,2AD,3AD,.)のためBCには+1する。	(?)
		//年月日すべて0始まりではなく、1始まりのため、+1にする。				(?)
		//ただし、紀元後は定数項1720994.5に含まれるため、加算不要				(?)
		if(jyear < 0)	{++jyear;}

		var	jm=month;
		++jm;																	//	(?)
		if(month <= 2)	{--jyear;jm+=12;}	//	1月,2月は前年の13月,14月とみなすため、年-1として、月に12を加算

		//(2)ユリウス暦からグレゴリオ暦採用のときの不連続性を調べる
		var	firstYear = function(yy,mm,dd) {
		//	1582年10月15日(グレゴリウス元年)を超えるかを調べるため、
		//	1年12ヵ月、1ヵ月31とした日数を算出。
		//	この日数で比較する
			return (dd+31*(mm+12*yy));
		};
		//	BC の場合は紀元までの日数 1720995 - BC +月(1->13,2->14) + 日 - 0.5(起算開始は12時から)
		//	AD の場合は紀元までの日数 1720995 + AD +月(1->13,2->14) + 日 - 0.5(起算開始は12時から)
		//	   元日			  ↓年月日すべて0始まりではなく、1始まりのため、+1にする。
		//	 -4713年 -  1年 + 1年	→	-4713年
		//		 1月 + 12月 + 1月	→	   14月
		//	   0.5日	    + 1日	→	  1.5日
		//	--------------------------------------
		//							  [4713 * 365.25] + [14 * 30.6001] + 1.5 = -1720994.5
		//	30.6001 is the days per month approximation (365-31-28)/10 (ie av month days without jan & feb).
		//	30.6001は、月近似(365-31-28)/10(つまりjan & febのない月日)当たり時期である。
		var	jul = Math.floor(365.25 * jyear) + Math.floor(30.6001 * jm) + day + 1720994.5;
		if(firstYear(year, month, day) >= firstYear(1582, 10, 15)){
		//グレゴリウス暦の場合、閏年は4の倍数以外に、400の倍数の年は閏年。しかし、100の倍数でない年。
//			var ja = Math.floor(0.01 * jyear);
//			jul = jul + 2 - ja + Math.floor(0.25 * ja);
			jul-=10;											//1582年10月5日～1582年10月14日	消えた10日間
			jul-=(Math.floor(jyear/100)-Math.floor(1582/100));	//100の倍数は閏年ではない
			jul+=(Math.floor(jyear/400)-Math.floor(1582/400));	//400の倍数の年は閏年
		}

		var	t  = sec / (24*60*60);
			t += min / (24*60);
			t += hour/ (24);

			jul += t;

		return jul;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	ユリウス日 → 年月日.時分秒
	//	書式	caldat (ユリウス日)
	//	機能	ユリウス日（JD）から年月日、時分秒（世界時）を計算します。
	//			入力が1582年10月4日まではユリウス暦で表し、1582年10月15日から
	//			はグレゴリオ暦で表します。
	//				戻り値のオブジェクトのプロパティの内訳
	//				year ... 年  month ... 月  day ... 日
	//				hour ... 時    min ... 分  sec ... 秒
	//			なお、ユリウス日の換算においては、紀元元年の前年を0年として
	//			いるため、これを紀元前1年とする方法で扱う場合は、+1年して扱う
	//			必要があります。（例えば－4712年は紀元前4713年です）。
	//
	//-------------------------------------------------------------------------
	caldat : function (julian) {
		// 省略されている場合、現在時刻を使う
		if( !julian ) julian = this.julianday();

		var	IGREG=2299161;	//2299161日=1582年10月15日:グレゴリオ暦導入
		julian += 0.5;	//0.5(起算開始は12時から)
		if (julian >= IGREG) {
		//グレゴリオ暦
			var	jalpha = Math.floor(((julian-1867216)-0.25)/36524.25);	//365.242189572日/年
			var	ja = julian+1+jalpha-Math.floor(0.25*jalpha);
		} else {
		//ユリウス暦
			var	ja = julian;
		}
		var	jb=ja+1524;
		var	jc=Math.floor(6680.0+((jb-2439870)-122.1)/365.25);
		var	jd=Math.floor(365*jc+(0.25*jc));
		var	je=Math.floor((jb-jd)/30.6001);
		var	date = {};
			date.day=Math.floor(jb-jd-Math.floor(30.6001*je));
			date.month=je-1;
		if (date.month > 12) date.month -= 12;
			date.year=jc-4715;
		if (date.month > 2) --(date.year);
		//	なお、ユリウス日の換算においては、紀元元年の前年を0年として
		//	いるため、これを紀元前1年とする方法とは1年ずつの差異があるこ
		//	とに注意しなければならない（例えば－4712年は紀元前4713年である)
		if (date.year <= 0) --(date.year);

	var	tm=(24*60*60)*( julian - Math.floor( julian ) );
		date.hour = Math.floor(   tm / (60*60) );
		date.min  = Math.floor( ( tm - (60*60)*date.hour ) / 60 );
		date.sec  = Math.floor(   tm - (60*60)*date.hour - 60*date.min );

		//★日付が０になる仮対応、月末のみのようなので、情けない...
		//おそらく、閏年の計算がグレゴリウス暦であることを前提にした上記の
		//計算が紀元前44から始まる閏年の計算に当てはまらないため発生している
		//と思われる。
		// 国立天文台のサイトでは正しい計算ができている。方法を知りたい
		//	http://eco.mtk.nao.ac.jp/cgi-bin/koyomi/cande/jd2date.cgi
		if( date.day == 0 ) {
			date.month--;
			if( date.month < 1 ) {
				date.month=12;
				date.year--;
			}
			date.day = Calendar.Julian.dayMonth(date.year, date.month);
		}
		return date;
	},

	//-------------------------------------------------------------------------
	//
	//	名称	閏年判定
	//	書式	LeapYear (西暦年)
	//	機能	西暦年の平年、閏年の判定を行ないます。
	//			ユリウス暦(1582年以前)の場合
	//			  4の倍数の年は閏年。
	//			グレゴリウス暦(1582年より後)の場合
	//			  4の倍数でしかも100の倍数でない年、または400の倍数の年は閏年。
	//
	//				true : 閏年
	//				false: 平年
	//
	//			解説の参考は wikipedia
	//			http://ja.wikipedia.org/wiki/ユリウス暦
	//
	//			紀元前45年から紀元8年までの間どのような周期で閏年が置かれてい
	//			たのかは、詳しい記録が残っておらず、何度か論議になった。
	//			閏年は4年に1回と決められたが、カエサルの死後、誤って3年に1回ず
	//			つ閏日が挿入された。この誤りを修正するため、ローマ皇帝アウグス
	//			トゥスは、紀元前6年から紀元後7年までの数年間、閏年を停止した。
	//			紀元9年以降に使われた方式は、西暦年が4で割り切れる年を閏年とし
	//			、その4年に1度の閏年は、平年より1日多い366日とするために、2月
	//			の日数を1日増やして29日とする。
	//			1年を原則として365日とするが、4年ごとに閏年を置き、その年の2月
	//			末に1日を加えて366日とする。これにより、平均年を365.25日とする
	//			。正確な1太陽年とは1年につき約11分15秒の誤差（2008年におけるも
	//			の）があるが、それでもカエサルの時代としては格段に正確な暦であ
	//			った。なお、正確に365.25日を1年とする（すなわち、1年 = 31 557
	//			600 秒　= 365.25日×86 400秒）時間単位をユリウス年といい、天文
	//			学で広く用いられる。例えば1光年は、真空中の光が1ユリウス年に進
	//			む距離である。
	//
	//-------------------------------------------------------------------------
	isLeapYear : function (year) {
		//ユリウス暦
		if( year <= 1582 ) {
			//暦は44年からスタートしますが，誤って3年おきに閏年を入れてしまったため，
			//紀元前8年から紀元後8年まで閏年を停止しています．
				  if( year < -44 )					return false;
			else if( -44<= year && year < -8 )	return ( year%4 == 0 );
			else if( -8 <= year && year <= 8)	return false;
			else /*if( year > 8 )	*/				return ( year%4 == 0 );
		//グレゴリウス暦
		} else	return ((year%4 == 0 && year%100 != 0) || year%400 == 0 );
	},
	//-------------------------------------------------------------------------
	//
	//	名称	日数取得
	//	書式	dayMonth (西暦年) (月<1-12>)
	//	機能	西暦年と月から、その月の日数<1-31>を取得します。
	//
	//-------------------------------------------------------------------------
	dayMonth : function (year, month) {
		if (  year == undefined &&
			 month == undefined  )	{
		//全て省略されている場合、現在時刻を使う
		//hour, min, sec は julianday()で12:00:00とされる
			var	today = new Date();
			  year =  today.getUTCFullYear();
			 month =  today.getUTCMonth()+1;
		}
		var	lastday = Array(31,28,31,30,31,30,31,31,30,31,30,31);
		if(month < 1 || 12 < month ){
			alert("Calendar.Julian.dayMonth : parameter #2 : month="+month+" (1-12)");
			return -1;
		}
		//	日数の算出
		if(month==2 && Calendar.Julian.isLeapYear(year)) return 29;
		return lastday[month-1];
	},
	//-------------------------------------------------------------------------
	//
	//	名称	年月日--->曜日値
	//	書式	DayWeek (西暦年) (月<1-12>) (日<1-31>)
	//	機能	西暦年、月と日にちから、その日の曜日の算出を行ないます。
	//			曜日値 = 0:日 1:月 2:火 3:水 4:木 5:金 6:土
	//
	//-------------------------------------------------------------------------
	weekday : function ( year, month, day, hour, min, sec ) {
		if (  year == undefined &&
			 month == undefined &&
			   day == undefined  )	{
		//全て省略されている場合、現在時刻を使う
		//hour, min, sec は julianday()で12:00:00とされる
			var	today = new Date();
			  year =  today.getUTCFullYear();
			 month =  today.getUTCMonth()+1;
			   day =  today.getUTCDate();
		}
		var	number = (this.julianday(year, month, day, hour, min, sec)+1)%7;
		return number;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	第何何曜日
	//	書式	specificDayOfMonth ()
	//	機能	第何何曜日という数え方について
	//			 1日から 7日は「第一何曜日」
	//			 8日から14日は「第二何曜日」
	//			15日から21日は「第三何曜日」
	//			22日から28日は「第四何曜日」
	//			29日以降は「第五何曜日」となります。
	//
	//			つまりその月の１日から７日までの期間に存在する日曜日が「第一日曜日」。
	//
	//-------------------------------------------------------------------------
	specificDayOfMonth : function ( day ) {
		return Math.floor((day - 1 ) / 7) + 1;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	指定した年月の第○ △曜日の日付を求める
	//	書式	getDateWeekNum (myYear, myMonth, myWeekday, weekNum)
	//				weekNum : 1,2,3,4,5,..	第1△曜日,第2△曜日,...
	//						  0				最終△曜日,
	//						 -1,-2,-3,..	最終-1△曜日,最終-2△曜日,...
	//	機能	指定した年月の第○ △曜日の日付を求める
	//
	//		http://tatehide-blog.net/archives/excelvba_getdateweeknum.html
	//
	//-------------------------------------------------------------------------
	dateWeekNum : function ( myYear, myMonth, myWeekday, weekNum ) {
		if(weekNum <= 0) {
			myMonth++;
		}
	   // 指定した年月の1日の曜日番号求める
		var	nyDate = new Date(myYear, myMonth-1, 1);
		var	firstWeekday = nyDate.getDay();

	   //1日の曜日番号と求めたい曜日番号の差分を求める
		var Sabun = myWeekday - firstWeekday;
		if( Sabun < 0 ) {
			Sabun += 7;
		}
	   // 目的の日付データを求めて返す
	   return new Date(myYear, myMonth-1, (weekNum - 1) * 7 + 1 + Sabun );
	},
	//-------------------------------------------------------------------------
	//	名称	年月日を整える
	//			例えば、 month は 1～12 だが、 month=13が入力された場合
	//			year++; month=1 に調整する。
	//-------------------------------------------------------------------------
	dateCorrection : function (year, month, day, hour, min, sec) {
		if( sec > 0 )	min+=parseInt(sec/60);
		else			for(;sec<0;sec+=60 ) min--;
		if( min > 0 )	hour+=parseInt(min/60);
		else			for(;min<0;min+=60 ) hour--;
		if( hour > 0 )	day+=parseInt(hour/24);
		else			for(;hour<0;hour+=60 ) day--;

		if( month > 12 ) for(;month>12;month-=12 ) year++;
		if( month <= 0 ) for(;month<=0;month+=12 ) year--;

		var	ju = this.julianday(year, month,1, hour, min, sec);
		ju+=(day-1);
		return this.caldat(ju);
	},
	caldatCorrection : function ( caldat ) {
		return this.dateCorrection(
			 caldat.year
			,caldat.month
			,caldat.day
			,caldat.hour
			,caldat.min
			,caldat.sec
		);
	},
	className: "Calendar.Julian"
};

/* ======================================================================
	Calendar/Physics.js
   ====================================================================== */
Calendar.Physics = {
	//-------------------------------------------------------------------------
	//
	//	名称	角度の正規化 ( 0度～360度 )
	//	書式	normalizeAngle (角度[°])
	//	機能	0度～360度の範囲で角度の正規化を行います。
	//			角度同士を計算した結果が、(例えば、-90度や630度のように)範囲
	//			を超えてしまうことがあります、このような場合に、0度～360度の
	//			範囲に直す正規化処理を行います。
	//
	//-------------------------------------------------------------------------
	normalizeAngle : function (angle){
		if( angle < 0.0 || 360.0 <= angle){
			angle = angle - 360.0 * Math.floor( angle / 360.0 );
		}
		return angle;
	},

	//=========================================================================
	// 太陽の黄経 λsun を計算する
	//=========================================================================
	LONGITUDE_SUN : function (t){

	var	k=Math.PI/180.0;
	//-----------------------------------------------------------------------
	// 摂動項の計算
	//-----------------------------------------------------------------------
	var	ang = Calendar.Physics.normalizeAngle(  31557.0 * t + 161.0 );
	var	 th =         .0004 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  29930.0 * t +  48.0 );
		 th = th +    .0004 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   2281.0 * t + 221.0 );
		 th = th +    .0005 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(    155.0 * t + 118.0 );
		 th = th +    .0005 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  33718.0 * t + 316.0 );
		 th = th +    .0006 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   9038.0 * t +  64.0 );
		 th = th +    .0007 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   3035.0 * t + 110.0 );
		 th = th +    .0007 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  65929.0 * t +  45.0 );
		 th = th +    .0007 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  22519.0 * t + 352.0 );
		 th = th +    .0013 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  45038.0 * t + 254.0 );
		 th = th +    .0015 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 445267.0 * t + 208.0 );
		 th = th +    .0018 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(     19.0 * t + 159.0 );
		 th = th +    .0018 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  32964.0 * t + 158.0 );
		 th = th +    .0020 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  71998.1 * t + 265.1 );
		 th = th +    .0200 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  35999.05 * t + 267.52 );
		 th = th - 0.0048 * t * Math.cos( k*ang ) ;
		 th = th + 1.9147     * Math.cos( k*ang ) ;

	//-----------------------------------------------------------------------
	// 比例項の計算
	//-----------------------------------------------------------------------
		ang = Calendar.Physics.normalizeAngle( 36000.7695 * t );
		ang = Calendar.Physics.normalizeAngle( ang + 280.4659 );
		th  = Calendar.Physics.normalizeAngle( th + ang );

		return th;
	},

	//=========================================================================
	// 月の黄経 λmoon を計算する
	//=========================================================================
	LONGITUDE_MOON : function (t){

	var	k=Math.PI/180.0;
	//-----------------------------------------------------------------------
	// 摂動項の計算
	//-----------------------------------------------------------------------
	var	ang = Calendar.Physics.normalizeAngle( 2322131.0  * t + 191.0  );
	var	 th =      .0003 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(    4067.0  * t +  70.0  );
		 th = th + .0003 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  549197.0  * t + 220.0  );
		 th = th + .0003 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1808933.0  * t +  58.0  );
		 th = th + .0003 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  349472.0  * t + 337.0  );
		 th = th + .0003 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  381404.0  * t + 354.0  );
		 th = th + .0003 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  958465.0  * t + 340.0  );
		 th = th + .0003 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   12006.0  * t + 187.0  );
		 th = th + .0004 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   39871.0  * t + 223.0  );
		 th = th + .0004 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  509131.0  * t + 242.0  );
		 th = th + .0005 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1745069.0  * t +  24.0  );
		 th = th + .0005 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1908795.0  * t +  90.0  );
		 th = th + .0005 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 2258267.0  * t + 156.0  );
		 th = th + .0006 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  111869.0  * t +  38.0  );
		 th = th + .0006 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   27864.0  * t + 127.0  );
		 th = th + .0007 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  485333.0  * t + 186.0  );
		 th = th + .0007 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  405201.0  * t +  50.0  );
		 th = th + .0007 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  790672.0  * t + 114.0  );
		 th = th + .0007 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1403732.0  * t +  98.0  );
		 th = th + .0008 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  858602.0  * t + 129.0  );
		 th = th + .0009 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1920802.0  * t + 186.0  );
		 th = th + .0011 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1267871.0  * t + 249.0  );
		 th = th + .0012 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1856938.0  * t + 152.0  );
		 th = th + .0016 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  401329.0  * t + 274.0  );
		 th = th + .0018 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  341337.0  * t +  16.0  );
		 th = th + .0021 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   71998.0  * t +  85.0  );
		 th = th + .0021 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  990397.0  * t + 357.0  );
		 th = th + .0021 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  818536.0  * t + 151.0  );
		 th = th + .0022 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  922466.0  * t + 163.0  );
		 th = th + .0023 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   99863.0  * t + 122.0  );
		 th = th + .0024 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1379739.0  * t +  17.0  );
		 th = th + .0026 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  918399.0  * t + 182.0  );
		 th = th + .0027 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(    1934.0  * t + 145.0  );
		 th = th + .0028 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  541062.0  * t + 259.0  );
		 th = th + .0037 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1781068.0  * t +  21.0  );
		 th = th + .0038 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(     133.0  * t +  29.0  );
		 th = th + .0040 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1844932.0  * t +  56.0  );
		 th = th + .0040 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1331734.0  * t + 283.0  );
		 th = th + .0040 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  481266.0  * t + 205.0  );
		 th = th + .0050 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   31932.0  * t + 107.0  );
		 th = th + .0052 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  926533.0  * t + 323.0  );
		 th = th + .0068 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  449334.0  * t + 188.0  );
		 th = th + .0079 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  826671.0  * t + 111.0  );
		 th = th + .0085 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1431597.0  * t + 315.0  );
		 th = th + .0100 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1303870.0  * t + 246.0  );
		 th = th + .0107 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  489205.0  * t + 142.0  );
		 th = th + .0110 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1443603.0  * t +  52.0  );
		 th = th + .0125 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   75870.0  * t +  41.0  );
		 th = th + .0154 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  513197.9  * t + 222.5  );
		 th = th + .0304 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  445267.1  * t +  27.9  );
		 th = th + .0347 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  441199.8  * t +  47.4  );
		 th = th + .0409 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  854535.2  * t + 148.2  );
		 th = th + .0458 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 1367733.1  * t + 280.7  );
		 th = th + .0533 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  377336.3  * t +  13.2  );
		 th = th + .0571 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   63863.5  * t + 124.2  );
		 th = th + .0588 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  966404.0  * t + 276.5  );
		 th = th + .1144 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(   35999.05 * t +  87.53 );
		 th = th + .1851 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  954397.74 * t + 179.93 );
		 th = th + .2136 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  890534.22 * t + 145.7  );
		 th = th + .6583 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle(  413335.35 * t +  10.74 );
		 th = th + 1.2740 * Math.cos( k*ang );
		ang = Calendar.Physics.normalizeAngle( 477198.868 * t + 44.963 );
		 th = th + 6.2888 * Math.cos( k*ang );

	//-----------------------------------------------------------------------
	// 比例項の計算
	//-----------------------------------------------------------------------
		ang = Calendar.Physics.normalizeAngle(  481267.8809 * t );
		ang = Calendar.Physics.normalizeAngle(  ang + 218.3162 );
		th  = Calendar.Physics.normalizeAngle(  th  +  ang );

		return th
	},

	//-------------------------------------------------------------------------
	//
	//	名称	月齢算出
	//	書式	moonPhase (西暦年) (月<1-12>) (日<1-31>)
	//	機能	月齢（月の満ち欠け）を計算します。
	//
	//		暦表時は次のように定められていた。
	//		o1900年の初め近くで太陽の幾何学的平均黄経が279゜41'48".04となった瞬間を起点
	//		 とし、この時を暦表時で1900年1月0日12時とする。
	//		oこの瞬間における回帰年の31556925.9747分の1を1秒と定義する。
	//
	//		1984年からこの暦表時にかわる体系として採用されたのが力学時である。これは
	//		次のように定められる。
	//		oTAIで1977年1月1日0時0分0秒を力学時で1977年1月1.0003725日とする。
	//		o力学時の1日は平均海面における原子時計による秒の86400倍とする。
	//
	//		月例計算のコメント
	//		http://merganser.math.gvsu.edu/myth/moon/
    //
	//		//365.242189572日
	//		//365.242189572日/12=30.436849131日
	//		//月周期 29.530589日=708.72時間
	//		//365.242189572日/29.530589日=12.368266327908325837998016226497
	//		http://api.sekido.info/qreki-doc
	//
	//-------------------------------------------------------------------------
	moonPhase : function (year,month,day) {
//2019.08.24 add start
		if ( ! year &&
			 !month &&
			 !  day  )	{
		//全て省略されている場合、現在時刻を使う
			var	today = new Date();
			  year =  today.getFullYear();
			 month =  today.getMonth()+1;
			   day =  today.getDate();
		}
//2019.08.24 add end
		//月齢定数
		var moonage_g = [0,2,0,2,2,4,5,6,7,8,9,10];
		//グレゴリオ歴による計算
//2019.08.24 mod start
//		return ((((year-11)%19)*11+moonage_g[month-1]+day)%30);
		return ((((year-11)%19)*11+moonage_g[month-1]+day)%30)+1;
//2019.08.24 mod end
	},
////	moonPhase : function (year,month,day) {
////		if ( ! year &&
////			 !month &&
////			 !  day  )	{
////		//全て省略されている場合、現在時刻を使う
////			var	today = new Date();
////			  year =  today.getFullYear();
////			 month =  today.getMonth()+1;
////			   day =  today.getDate();
////		}
////		// 月齢の算出
////	//	n = number_of_phase + phase / 4.0;	//number_of_phase (1900年1月以来の相の回数) phase (相<0:新月,1:上弦の月,2:満月,3:下弦の月>)
////		var n = Math.floor(12.37 * (year -1900 + ((1.0 * month - 0.5)/12.0)));
////		var RAD = Math.PI/180.0;
////		var t = n / 1236.85;
////		var t2 = t * t;
////		var as = 359.2242 + 29.105356 * n;
////		var am = 306.0253 + 385.816918 * n + 0.010730 * t2;
////		var xtra = 0.75933 + 1.53058868 * n + ((1.178e-4) - (1.55e-7) * t) * t2;
////			xtra += (0.1734 - 3.93e-4 * t) * Math.sin(RAD * as)
////											 - 0.4068 * Math.sin(RAD * am);
////		var i = (xtra > 0.0 ? Math.floor(xtra) :  Math.ceil(xtra - 1.0));
////		var j1 = Calendar.Julian.julianday(year,month,day);
////		var jd = (2415020 + 28 * n) + i;
////		return (j1-jd + 30)%30;
////	},
	//-------------------------------------------------------------------------
	//
	//	名称	月齢算出
	//	書式	age_of_the_moon (1900年1月以来の相の回数) (相<0:新月,1:上弦の月
	//				,2:満月,3:下弦の月>) (ユリウス日の整数部) (ユリウス日の小
	//				数部)
	//	機能	月齢（月の満ち欠け）を計算します。整数number_of_phaseと、求め
	//			たい相phase(0:新月,1:上弦の月,2:満月,3:下弦の月)を与えると、
	//			1900年1月以来number_of_phase回目のその相のユリウス日の
	//			julius_day を返します。グリニッジ標準時を仮定します。
	//
	//-------------------------------------------------------------------------
	age_of_the_moon : function (number_of_phase, phase) {
		var	julius_day=0;
		var	point_julius_day=0;
		if ( number_of_phase < 0 ){
			alert("Calendar.Physics.age_of_the_moon : error : parameter #1 number_of_phase=" + number_of_phase );
			return -1;
		}

		// 月齢の算出
		var RAD = Math.PI/180.0;
		var c = number_of_phase + phase / 4.0;
		var t = c / 1236.85;
		var t2 = t * t;
		var as = 359.2242 + 29.105356 * c;
		var am = 306.0253 + 385.816918 * c + 0.010730 * t2;
		var julius_day = Math.floor(2415020 + 28 * number_of_phase + 7 * phase);
		var xtra = 0.75933 + 1.53058868 * c + ((1.178e-4)-(1.55e-7)*t) * t2;
		if		(phase == 0 || phase == 2)	xtra += (0.1734-3.93e-4*t)*Math.sin(RAD*as)-0.4068*Math.sin(RAD*am);
		else if	(phase == 1 || phase == 3)	xtra += (0.1721-4.0e-4*t)*Math.sin(RAD*as)-0.6280*Math.sin(RAD*am);
		else{
			alert("age_of_the_moon : error : parameter #2 phase("+phase+") = phase is unknown in flmoon");
			return -1;
		}
		var day=(xtra >= 0.0 ? Math.floor(xtra) : Math.ceil(xtra-1.0));
		julius_day += day;
		point_julius_day = xtra - day;
		return (julius_day+point_julius_day);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	月の描画
	//	書式	drawMoon ( moonPhase, moonCanvas )
	//	機能	月齢のイメージをcanvasに描画します。
	//
	//-------------------------------------------------------------------------
	//draws the lunar phase
//2019.08.24 mod start
	drawMoon : function(moonPhase, moonCanvas, background_color){
		if( !background_color ) background_color = 'white';
//	drawMoon : function(moonPhase, moonCanvas){
//	var	background_color = 'rgba(255,255,255,0)';	// 透明だと、楕円が見えてしまう
//2019.08.24 mod end

		var	ctx=moonCanvas.getContext('2d');

		//draw half moon
		var	CYRCL_RADIUS=100;
		var	centerX=moonCanvas.width/2;
		var	centerY=moonCanvas.height/2;
		var	moonFill=ctx.createRadialGradient(centerX, centerY, CYRCL_RADIUS, centerX, centerY, 0.9*CYRCL_RADIUS);
		moonFill.addColorStop(0, background_color);
		moonFill.addColorStop(1, '#D0CD00');	//濃い黄色(月の色)

		ctx.beginPath();
		ctx.arc(centerX,centerY,CYRCL_RADIUS,270*(Math.PI/180),90*(Math.PI/180),(moonPhase<15)?false:true);
		ctx.fillStyle=moonFill;
		ctx.fill();

		//draw moon fill
		var	OVAL_DIAMETER=2*CYRCL_RADIUS;
		var	ovalWidth=(moonPhase<15)?-OVAL_DIAMETER+moonPhase*28.5:OVAL_DIAMETER-((moonPhase-15)*28.5);
		var	ovalColor=(ovalWidth>0)? moonFill:background_color;

		drawEllipse(ctx,centerX-ovalWidth/2,0,ovalWidth,OVAL_DIAMETER,ovalColor);
		function drawEllipse(ctx, x, y, w, h,fill) {
		var	kappa = .5522848,
			ox = (w / 2) * kappa, // control point offset horizontal
			oy = (h / 2) * kappa, // control point offset vertical
			xe = x + w,			  // x-end
			ye = y + h,			  // y-end
			xm = x + w / 2,		  // x-middle
			ym = y + h / 2;		  // y-middle

		ctx.beginPath();
		ctx.moveTo(x, ym);
		ctx.bezierCurveTo(x, ym - oy, xm - ox, y, xm, y);
		ctx.bezierCurveTo(xm + ox, y, xe, ym - oy, xe, ym);
		ctx.bezierCurveTo(xe, ym + oy, xm + ox, ye, xm, ye);
		ctx.bezierCurveTo(xm - ox, ye, x, ym + oy, x, ym);
		ctx.fillStyle=ovalColor;
		ctx.fill();
		}
	},
	drawMoon1 : function( moonPhase, moonCanvas, background_color ){
		if( !background_color ) background_color = 'white';

		var	ctx=moonCanvas.getContext('2d');

		//draw half moon
		var	radius=100;
		var	centerX=moonCanvas.width/2;
		var	centerY=moonCanvas.height/2;
		var	moonFill=ctx.createRadialGradient(centerX, centerY, radius, centerX, centerY, 0.9*radius);
		moonFill.addColorStop(0,  background_color );
		moonFill.addColorStop(1, '#D0CD00');	//濃い黄色(月の色)

		ctx.beginPath();
		ctx.arc(centerX,centerY,radius,270*(Math.PI/180),90*(Math.PI/180),(moonPhase<15)?false:true);
		ctx.fillStyle=moonFill;
		ctx.fill();

		//draw moon fill
		var	ovalWidth=-200;
		ovalWidth=(moonPhase<15)?-200+moonPhase*28.5:200-((moonPhase-15)*28.5);
		var	ovalColor=(ovalWidth>0)? moonFill:background_color;

		drawEllipse(ctx,centerX-ovalWidth/2,0,ovalWidth,200,background_color);
		function drawEllipse(ctx, x, y, w, h,fill) {
			var	kappa = .5522848,
				ox = (w / 2) * kappa, // control point offset horizontal
				oy = (h / 2) * kappa, // control point offset vertical
				xe = x + w,			  // x-end
				ye = y + h,			  // y-end
				xm = x + w / 2,		  // x-middle
				ym = y + h / 2;		  // y-middle

			ctx.beginPath();
			ctx.moveTo(x, ym);
			ctx.bezierCurveTo(x, ym - oy, xm - ox, y, xm, y);
			ctx.bezierCurveTo(xm + ox, y, xe, ym - oy, xe, ym);
			ctx.bezierCurveTo(xe, ym + oy, xm + ox, ye, xm, ye);
			ctx.bezierCurveTo(xm - ox, ye, x, ym + oy, x, ym);
			ctx.fillStyle=background_color;
			ctx.fill();
		}
	},
	className: "Calendar.Physics"
};

/* ======================================================================
	Calendar/Name.js
   ====================================================================== */
Calendar.Name = {
	//-------------------------------------------------------------------------
	//
	//	名称	月--->月名
	//	書式	month (月<1-12>) (言語)
	//	機能	月から、月名を取得します。
	//
	//-------------------------------------------------------------------------
	month : function ( month, dayform, index) {
		const monthname	=	{
			//	国コード(3桁)+月数(2桁)
			//	                FR                            DE                           JP                             ES                  GB                             US
				  1:'Jan' ,25001:['Janv.' ,'Janvier'  ] ,27601:['Jan.','Januar'   ] ,39201:[ '1月', '1月','睦月'  ] ,72401:'Enero'      ,82601:['Jan.','January'  ]    ,84001:['Jan.','January'  ]
				, 2:'Feb' ,25002:['Fév.'  ,'Février'  ] ,27602:['Feb.','Februar'  ] ,39202:[ '2月', '2月','如月'  ] ,72402:'Febrero'    ,82602:['Feb.','February' ]    ,84002:['Feb.','February' ]
				, 3:'Mar' ,25003:['Mars'  ,'Mars'     ] ,27603:['Mär.','März'     ] ,39203:[ '3月', '3月','弥生'  ] ,72403:'Marzo'      ,82603:['Mar.','March'    ]    ,84003:['Mar.','March'    ]
				, 4:'Apr' ,25004:['Avril' ,'Avril'    ] ,27604:['Apr.','April'    ] ,39204:[ '4月', '4月','卯月'  ] ,72404:'Abril'      ,82604:['Apr.','April'    ]    ,84004:['Apr.','April'    ]
				, 5:'May' ,25005:['Mai'   ,'Mai'      ] ,27605:['Mai' ,'Mai'      ] ,39205:[ '5月', '5月','皐月'  ] ,72405:'Mayo'       ,82605:['May' ,'May'      ]    ,84005:['May' ,'May'      ]
				, 6:'Jun' ,25006:['Juin'  ,'Juin'     ] ,27606:['Jun.','Juni'     ] ,39206:[ '6月', '6月','水無月'] ,72406:'Junio'      ,82606:['Jun.','June'     ]    ,84006:['Jun.','June'     ]
				, 7:'Jul' ,25007:['Juill.','Juillet'  ] ,27607:['Jul.','Juli'     ] ,39207:[ '7月', '7月','文月'  ] ,72407:'Julio'      ,82607:['Jul.','July'     ]    ,84007:['Jul.','July'     ]
				, 8:'Aug' ,25008:['Août'  ,'Août'     ] ,27608:['Aug.','August'   ] ,39208:[ '8月', '8月','葉月'  ] ,72408:'Agosto'     ,82608:['Aug.','August'   ]    ,84008:['Aug.','August'   ]
				, 9:'Sep' ,25009:['Sept.' ,'Septembre'] ,27609:['Sep.','September'] ,39209:[ '9月', '9月','長月'  ] ,72409:'Septiembre' ,82609:['Sep.','September']    ,84009:['Sep.','September']
				,10:'Oct' ,25010:['Oct.'  ,'Octobre'  ] ,27610:['Okt.','Oktober'  ] ,39210:['10月','10月','神無月'] ,72410:'Octubre'    ,82610:['Oct.','October'  ]    ,84010:['Oct.','October'  ]
				,11:'Nov' ,25011:['Nov.'  ,'Novembre' ] ,27611:['Nov.','November' ] ,39211:['11月','11月','霜月'  ] ,72411:'Noviembre'  ,82611:['Nov.','November' ]    ,84011:['Nov.','November' ]
				,12:'Dec' ,25012:['Déc.'  ,'Décembre' ] ,27612:['Dez.','Dezember' ] ,39212:['12月','12月','師走'  ] ,72412:'Diciembre'  ,82612:['Dec.','December' ]    ,84012:['Dec.','December' ]
		};
		if ( month == undefined  )	{
		//全て省略されている場合、現在時刻を使う
		//hour, min, sec は julianday()で12:00:00とされる
			var	today = new Date();
			 month =  today.getMonth()+1;
		}
		if ( !dayform ) {
			dayform = 'default';
		}else{
			dayform = dayform.toUpperCase();
		}
		if( !Calendar.Name.iso_3166_1[dayform] ) {
			dayform = 'default';
		}
		var	name = monthname[Calendar.Name.iso_3166_1[dayform]*100+month];
		if( Array.isArray(name) ) {
			if( ! index ) index = 0;
			if(name.length <= index )	name = name[0];
			else						name = name[index];
		}
		return name;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	曜日--->曜日名
	//	書式	week (曜日<0-6>) (言語)
	//	機能	曜日の数値から、曜日名を取得します。
	//
	//-------------------------------------------------------------------------
	week : function ( weekday, dayform, index ) {

		const weekname	=	{
			//	国コード(3桁)+曜日数(2桁)
			//	                FR                        DE                          JP              ES                             GB                           US
				  0:'Sun' ,25000:['Dim','Dimanche'] ,27600:['So.','Sonntag'   ] ,39200:'日'     ,72400:['dom.'   ,'Domingo'  ] ,82600:['Sun.','Sunday'   ]  ,84000:['Sun.','Sunday'   ]
				, 1:'Mon' ,25001:['Lun','Lundi'   ] ,27601:['Mo.','Montag'    ] ,39201:'月'     ,72401:['lun.'   ,'Lunes'    ] ,82601:['Mon.','Monday'   ]  ,84001:['Mon.','Monday'   ]
				, 2:'Tue' ,25002:['Mar','Mardi'   ] ,27602:['Di.','Dienstag'  ] ,39202:'火'     ,72402:['mart.'  ,'Martes'   ] ,82602:['Tue.','Tuesday'  ]  ,84002:['Tue.','Tuesday'  ]
				, 3:'Wed' ,25003:['Mer','Mercredi'] ,27603:['Mi.','Mittwoch'  ] ,39203:'水'     ,72403:['miérc.' ,'Miércoles'] ,82603:['Wed.','Wednesday']  ,84003:['Wed.','Wednesday']
				, 4:'Thu' ,25004:['Jeu','Jeudi'   ] ,27604:['Do.','Donnerstag'] ,39204:'木'     ,72404:['juev.'  ,'Jueves'   ] ,82604:['Thu.','Thursday' ]  ,84004:['Thu.','Thursday' ]
				, 5:'Fri' ,25005:['Ven','Vendredi'] ,27605:['Fr.','Freitag'   ] ,39205:'金'     ,72405:['viernes','Viernes'  ] ,82605:['Fri.','Friday'   ]  ,84005:['Fri.','Friday'   ]
				, 6:'Sat' ,25006:['Sam','Samedi'  ] ,27606:['Sa.','Samstag'   ] ,39206:'土'     ,72406:['sáb.'   ,'Sábado'   ] ,82606:['Sat.','Saturday' ]  ,84006:['Sat.','Saturday' ]
		};

		if (  weekday == undefined  )	{
		//全て省略されている場合、現在時刻を使う
		//hour, min, sec は julianday()で12:00:00とされる
			weekday = (Calendar.Julian.julianday()+1)%7;
		}
		if ( !dayform ) {
			dayform = 'default';
		}else{
			dayform = dayform.toUpperCase();
		}
		if( !Calendar.Name.iso_3166_1[dayform] ) {
			dayform = 'default';
		}
		var	name = weekname[Calendar.Name.iso_3166_1[dayform]*100+weekday];
		if( Array.isArray(name) ) {
			if( ! index ) index = 0;
			if(name.length <= index )	name = name[0];
			else						name = name[index];
		}
		return name;
	},
	iso_3166_1 : {
	//	ISO 3166-1 国コード二字
	//		http://ja.wikipedia.org/wiki/ISO_3166-1
		'default':0
			,'FR':250		//フランス
			,'DE':276		//ドイツ
			,'JP':392
			,'ES':724		//スペイン
			,'GB':826		//イギリス
			,'GB-ENG':826	//イギリス
			,'GB-NIR':826	//イギリス
			,'GB-SCT':826	//イギリス
			,'GB-WLS':826	//イギリス
			,'US':840		//アメリカ合衆国
	},
	iso_3166_2_GB : {
	//	ISO 3166-2:GB
	//	https://ja.wikipedia.org/wiki/ISO_3166-2:GB
		 'GB-ENG':'England'				//イングランド
		,'GB-NIR':'Northern Ireland'	//北アイルランド
		,'GB-SCT':'Scotland'			//スコットランド
		,'GB-WLS':'Wales'				//ウェールズ [Cymru GB-CYM]
	},
	className: "Calendar.Name"
};

/* ======================================================================
	Calendar/TenpoCalendar.js
   ====================================================================== */
Calendar.TenpoCalendar = {
	ecliptic : {			// [0]:直前にあたる二分二至の時刻と黄径, [1～4]:中気の時刻と黄径
		longitude : [],		//	黄経
		time : []			//	時刻（ユリウス日）
	},
	kyureki : {
		year  : 0,			//	年
		leap  : false,		//	平月／閏月 false:平月  true:閏月
		month : 0,			//	月
		day   : 0			//	日
	},
	//-------------------------------------------------------------------------
	//
	//	名称	天保歴 月日--->六曜値
	//	書式	rokuyou (天保歴の月) (天保歴の日)
	//	機能	西暦年の平年、閏年の判定を行ないます。
	//
	//-------------------------------------------------------------------------
	rokuyouName	:	Array( "先勝", "友引", "先負", "仏滅", "大安", "赤口" ),
	rokuyou : function (month, day) {
		return (month+day-2)%6;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	日干支
	//	書式	etoday (ユリウス日)
	//	機能	ユリウス日の干支を計算します。
	//			http://www.rikanenpyo.jp/kaisetsu/koyomi/koyomi_011.html
	//			例 )
	//			document.write("今日の干支 : "+etoDayName[etoday()]+"("+etoday()+")<br/>");
	//
	//-------------------------------------------------------------------------
	etoDayName	:	{
					 0:"甲子" ,10:"甲戌" ,20:"甲申" ,30:"甲午" ,40:"甲辰" ,50:"甲寅"
					,1:"乙丑" ,11:"乙亥" ,21:"乙酉" ,31:"乙未" ,41:"乙巳" ,51:"乙卯"
					,2:"丙寅" ,12:"丙子" ,22:"丙戌" ,32:"丙申" ,42:"丙午" ,52:"丙辰"
					,3:"丁卯" ,13:"丁丑" ,23:"丁亥" ,33:"丁酉" ,43:"丁未" ,53:"丁巳"
					,4:"戊辰" ,14:"戊寅" ,24:"戊子" ,34:"戊戌" ,44:"戊申" ,54:"戊午"
					,5:"己巳" ,15:"己卯" ,25:"己丑" ,35:"己亥" ,45:"己酉" ,55:"己未"
					,6:"庚午" ,16:"庚辰" ,26:"庚寅" ,36:"庚子" ,46:"庚戌" ,56:"庚申"
					,7:"辛未" ,17:"辛巳" ,27:"辛卯" ,37:"辛丑" ,47:"辛亥" ,57:"辛酉"
					,8:"壬申" ,18:"壬午" ,28:"壬辰" ,38:"壬寅" ,48:"壬子" ,58:"壬戌"
					,9:"癸酉" ,19:"癸未" ,29:"癸巳" ,39:"癸卯" ,49:"癸丑" ,59:"癸亥"
					},
	etoday : function (jday) {
		if ( jday == undefined )	jday = Calendar.Julian.julianday();
		return (Math.round(jday+(9/24))+49)%60;	//JST:(9/24)
	},

	monthName_normal:	Array("正月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"),
	//-------------------------------------------------------------------------
	//
	//	名称	西暦年月日--->天保歴 月日
	//	書式	Date (西暦の年) (西暦の月) (西暦の日)
	//	機能
	//			http://www.vector.co.jp/soft/dos/personal/se016093.html
	//
	//-------------------------------------------------------------------------
	Date : function (year, month, day) {

		if (  year == undefined &&
			 month == undefined &&
			   day == undefined  )	{
		//全て省略されている場合、現在時刻を使う
			var	today = new Date();
			  year =  today.getUTCFullYear();
			 month =  today.getUTCMonth()+1;
			   day =  today.getUTCDate();
		}

		var	julianday = Calendar.Julian.julianday(year, month, day, (12+9));	//JST:(12+9)//12:ユリウス日は12:00～
		this.calc_kyureki(julianday);
		//-----------------------------------------------------------------------
		// 計算結果の表示
		//-----------------------------------------------------------------------
		var	k_month="";
		var	k_date="";
		// 閏月の時
		if(this.kyureki.leap==1) k_month=" 閏";

		k_month += this.monthName_normal[this.kyureki.month-1];

		if(this.kyureki.day==1){
		// １日は、"朔日"と表示
			k_date="朔日";
		} else {
			k_date=String(this.kyureki.day) + "日";
		}

		// 六曜を計算
		var	roku=this.rokuyouName[this.rokuyou(this.kyureki.month,this.kyureki.day)];

		// 計算結果を表示
		document.write(k_month+" "+k_date+" "+roku+"です。<br>");
	},

	//=========================================================================
	//
	//	名称	ユリウス日 → 天保歴 年月日
	//	書式	calc_kyureki (ユリウス日)
	//	機能	ユリウス日（JD）から天保歴年月日（世界時）を計算します。
	//				戻り値の配列TIME[]の内訳
	//				TIME[0] ... 年  TIME[1] ... 月  TIME[2] ... 日
	//				TIME[3] ... 時  TIME[4] ... 分  TIME[5] ... 秒
	// kyureki : 答えの格納先（配列に答えをかえす）
	//           kyureki[0] : 天保歴年
	//           kyureki[1] : 平月／閏月 flag .... 平月:0 閏月:1
	//           kyureki[2] : 天保歴月
	//           kyureki[3] : 天保歴日
	//			http://www.vector.co.jp/soft/dos/personal/se016093.html
	//
	//=========================================================================
	calc_kyureki : function (tm0){

		//-----------------------------------------------------------------------
		// 計算対象の直前にあたる二分二至の時刻を求める
		// chu[0,0]:二分二至の時刻  chu[0,1]:その時の太陽黄経
		//-----------------------------------------------------------------------
		this.oukei_time(tm0,0,90.0);

		//-----------------------------------------------------------------------
		// 中気の時刻を計算（４回計算する）
		// chu[i,0]:中気の時刻  chu[i,1]:太陽黄経
		//-----------------------------------------------------------------------
		for(var i=1;i<4;i++){
			this.oukei_time(this.ecliptic.time[i-1]+32.0,i,30.0);
		}

		//-----------------------------------------------------------------------
		//  計算対象の直前にあたる二分二至の直前の朔の時刻を求める
		//-----------------------------------------------------------------------
	var	saku = new Array();
		saku[0]=this.calc_saku(this.ecliptic.time[0]);

		//-----------------------------------------------------------------------
		// 朔の時刻を求める
		//-----------------------------------------------------------------------
		for(i=1;i<5;i++){
	var	  tm=saku[i-1];tm+=30.0;
		  saku[i]=this.calc_saku(tm);
		// 前と同じ時刻を計算した場合（両者の差が26日以内）には、初期値を
		// +33日にして再実行させる。
		  if( Math.abs( Math.floor(saku[i-1])-Math.floor(saku[i]) ) <= 26.0 ){
		    saku[i]=this.calc_saku(saku[i-1]+35.0);
		  }
		}

		//-----------------------------------------------------------------------
		// saku[1]が二分二至の時刻以前になってしまった場合には、朔をさかのぼり過ぎ
		// たと考えて、朔の時刻を繰り下げて修正する。
		// その際、計算もれ（saku[4]）になっている部分を補うため、朔の時刻を計算
		// する。（近日点通過の近辺で朔があると起こる事があるようだ...？）
		//-----------------------------------------------------------------------
		if( Math.floor(saku[1]) <= Math.floor(this.ecliptic.time[0]) ){
		  for(i=0;i<5;i++){
		    saku[i]=saku[i+1];
		  }
		  saku[4]=this.calc_saku(saku[3]+35.0);
		}

		//-----------------------------------------------------------------------
		// saku[0]が二分二至の時刻以後になってしまった場合には、朔をさかのぼり足
		// りないと見て、朔の時刻を繰り上げて修正する。
		// その際、計算もれ（saku[0]）になっている部分を補うため、朔の時刻を計算
		// する。（春分点の近辺で朔があると起こる事があるようだ...？）
		//-----------------------------------------------------------------------
		else if( Math.floor(saku[0]) > Math.floor(this.ecliptic.time[0]) ){
		  for(i=4;i>0;i--){
		    saku[i]=saku[i-1];
		  }
		  saku[0]=this.calc_saku(saku[0]-27.0);
		}

		//-----------------------------------------------------------------------
		// 閏月検索Ｆｌａｇセット
		// （節月で４ヶ月の間に朔が５回あると、閏月がある可能性がある。）
		// lap=0:平月  lap=1:閏月
		//-----------------------------------------------------------------------
		if(Math.floor(saku[4]) <= Math.floor(this.ecliptic.time[3]) ){
	var	  lap=1;
		}
		else{
	var	  lap=0;
		}

		//-----------------------------------------------------------------------
		// 朔日行列の作成
		// m[i,0] ... 月名（1:正月 2:２月 3:３月 ....）
		// m[i,1] ... 閏フラグ（0:平月 1:閏月）
		// m[i,2] ... 朔日のjd
		//-----------------------------------------------------------------------
	var	leap  = [0,0,0,0,0];	//	平月／閏月 false:平月  true:閏月
	var	month = [0,0,0,0,0];	//	月
	var	day   = [0,0,0,0,0];	//	日
		month[0]=Math.floor(this.ecliptic.longitude[0]/30.0) + 2;
		if( leap[0] > 12 ){
		  month[0]-=12;
		}
		day[0]=Math.floor(saku[0]);leap[0]=0;

		for(i=1;i<5;i++){
		  if(lap==1 && i!=1 ){
		    if( Math.floor(this.ecliptic.time[i-1]) <= Math.floor(saku[i-1]) || Math.floor(this.ecliptic.time[i-1]) >= Math.floor(saku[i]) ){
		      month[i-1]=month[i-2];leap[i-1]=1;
		      day[i-1]=Math.floor(saku[i-1]);
		      lap=0;
		    }
		  }
		  month[i]=month[i-1]+1;
		  if( month[i] > 12 ){
		    month[i]-=12;
		  }
		  day[i]=Math.floor(saku[i]);leap[i]=0;
		}

		//-----------------------------------------------------------------------
		// 朔日行列から天保歴を求める。
		//-----------------------------------------------------------------------
	var	state=0;
		for(i=0;i<5;i++){
		  if(Math.floor(tm0) < Math.floor(day[i])){
		    state=1;
		    break;
		  }
		  else if(Math.floor(tm0) == Math.floor(day[i])){
		    state=2;
		    break;
		  }
		}
		if(state==0||state==1){
		  i--;
		}
		this.kyureki.leap=leap[i];
		this.kyureki.month=month[i];
		this.kyureki.day = Math.floor(tm0)-Math.floor(day[i])+1;

		//-----------------------------------------------------------------------
		// 天保歴年の計算
		// （天保歴月が10以上でかつ新暦月より大きい場合には、
		//   まだ年を越していないはず...）
		//-----------------------------------------------------------------------
	var	a = Calendar.Julian.caldat(tm0+(9/24));	//JST:(9/24)
		this.kyureki.year=a.year;
		if(this.kyureki.month > 9 && this.kyureki.month > a.month){
		  this.kyureki.year--;
		}

	},

	//=========================================================================
	// 直前の二分二至の時刻、中気の時刻を求める
	//
	// 呼び出し時にセットする変数
	// tm ........ 計算対象となる時刻（ユリウス日）
	// ecliptic ..... 戻り値を格納する配列のポインター
	// 戻り値 .... 二分二至の時刻、その時の黄経を配列で渡す
	// （戻り値の渡し方がちょっと気にくわないがまぁいいや。）
	//			http://www.vector.co.jp/soft/dos/personal/se016093.html
	//=========================================================================
	oukei_time : function (tm, args, angle){

		var	delta_t1=0;
		//-----------------------------------------------------------------------
		//時刻引数を分解する
		//-----------------------------------------------------------------------
	var	tm1 = Math.floor( tm );
	var	tm2 = tm - tm1;

		//-----------------------------------------------------------------------
		// JST ==> DT （補正時刻=0.0sec と仮定して計算）
		//-----------------------------------------------------------------------
		tm2-=9.0/24.0;

		//-----------------------------------------------------------------------
		// （直前の二分二至(angle=90)／中気(angle=30)）の黄経 λsun0 を求める
		//-----------------------------------------------------------------------
	var	t=(tm2+0.5) / 36525.0;
		t=t + (tm1-2451545.0) / 36525.0;
	var	rm_sun=Calendar.Physics.LONGITUDE_SUN( t );
	var	rm_sun0=angle*Math.floor(rm_sun/angle);

		//-----------------------------------------------------------------------
		// 繰り返し計算によって（直前の二分二至／中気）の時刻を計算する
		// （誤差が±1.0 sec以内になったら打ち切る。）
		//-----------------------------------------------------------------------
		delta_t1=0;
		for( var delta_t2 = 1.0 ; Math.abs( delta_t1+delta_t2 ) > ( 1.0 / 86400.0 ) ; ){

		//-----------------------------------------------------------------------
		// λsun を計算
		//-----------------------------------------------------------------------
		  t=(tm2+0.5) / 36525.0;
		  t=t + (tm1-2451545.0) / 36525.0;
		  rm_sun=Calendar.Physics.LONGITUDE_SUN( t );

		//-----------------------------------------------------------------------
		// 黄経差 Δλ＝λsun －λsun0
		//-----------------------------------------------------------------------
	var	delta_rm = rm_sun - rm_sun0 ;

		//-----------------------------------------------------------------------
		// Δλの引き込み範囲（±180°）を逸脱した場合には、補正を行う
		//-----------------------------------------------------------------------
		  if( delta_rm > 180.0 ){
		    delta_rm-=360.0;
		  }
		  else if( delta_rm < -180.0){
		    delta_rm+=360.0;
		  }

		//-----------------------------------------------------------------------
		// 時刻引数の補正値 Δt
		// delta_t = delta_rm * 365.2 / 360.0;
		//-----------------------------------------------------------------------
		  delta_t1 = Math.floor(delta_rm * 365.2 / 360.0);
		  delta_t2 = delta_rm * 365.2 / 360.0;
		  delta_t2 -= delta_t1;

		//-----------------------------------------------------------------------
		// 時刻引数の補正
		// tm -= delta_t;
		//-----------------------------------------------------------------------
		  tm1 = tm1 - delta_t1;
		  tm2 = tm2 - delta_t2;
		  if(tm2 < 0){
		    tm2+=1.0;tm1-=1.0;
		  }

		}

		//-----------------------------------------------------------------------
		// 戻り値の作成
		// ecliptic.time:時刻引数を合成するのと、DT ==> JST 変換を行い、戻り値とする
		// （補正時刻=0.0sec と仮定して計算）
		// ecliptic.longitude:黄経
		//-----------------------------------------------------------------------
		this.ecliptic.time[args] = tm2+9.0/24.0;
		this.ecliptic.time[args]+= tm1;
		this.ecliptic.longitude[args] = rm_sun0;

	},

	//=========================================================================
	// 朔の計算
	// 与えられた時刻の直近の朔の時刻（JST）を求める
	//
	// 呼び出し時にセットする変数
	// tm ........ 計算対象となる時刻（ユリウス日）
	// 戻り値 .... 朔の時刻
	//
	// ※ 引数、戻り値ともユリウス日で表し、時分秒は日の小数で表す。
	//			http://www.vector.co.jp/soft/dos/personal/se016093.html
	//
	//=========================================================================
	calc_saku : function (tm){

		//-----------------------------------------------------------------------
		// ループカウンタのセット
		//-----------------------------------------------------------------------
	var	lc=1;

		//-----------------------------------------------------------------------
		//時刻引数を分解する
		//-----------------------------------------------------------------------
	var	tm1 = Math.floor( tm );
	var	tm2 = tm - tm1;

		//-----------------------------------------------------------------------
		// JST ==> DT （補正時刻=0.0sec と仮定して計算）
		//-----------------------------------------------------------------------
		tm2-=9.0/24.0;

		//-----------------------------------------------------------------------
		// 繰り返し計算によって朔の時刻を計算する
		// （誤差が±1.0 sec以内になったら打ち切る。）
		//-----------------------------------------------------------------------
	var	delta_t1=0.0;
		for( var delta_t2 = 1.0 ; Math.abs( delta_t1+delta_t2 ) > ( 1.0 / 86400.0 ) ; lc++){

		//-----------------------------------------------------------------------
		// 太陽の黄経λsun ,月の黄経λmoon を計算
		// t = (tm - 2451548.0 + 0.5)/36525.0;
		//-----------------------------------------------------------------------
	var	  t=(tm2+0.5) / 36525.0;
		  t=t + (tm1-2451545.0) / 36525.0;
	var	  rm_sun=Calendar.Physics.LONGITUDE_SUN( t );
	var	  rm_moon=Calendar.Physics.LONGITUDE_MOON( t );

		//-----------------------------------------------------------------------
		// 月と太陽の黄経差Δλ
		// Δλ＝λmoon－λsun
		//-----------------------------------------------------------------------
	var	  delta_rm = rm_moon - rm_sun ;

		//-----------------------------------------------------------------------
		// ループの１回目（lc=1）で delta_rm < 0.0 の場合には引き込み範囲に
		// 入るように補正する
		//-----------------------------------------------------------------------
		  if( lc==1 && delta_rm < 0.0 ){
		      delta_rm = Calendar.Physics.normalizeAngle( delta_rm );
		  }
		//-----------------------------------------------------------------------
		//   春分の近くで朔がある場合（0 ≦λsun≦ 20）で、月の黄経λmoon≧300 の
		//   場合には、Δλ＝ 360.0 － Δλ と計算して補正する
		//-----------------------------------------------------------------------
		  else if( rm_sun >= 0 && rm_sun <= 20 && rm_moon >= 300 ){
		    delta_rm = Calendar.Physics.normalizeAngle( delta_rm );
		    delta_rm = 360.0 - delta_rm;
		  }
		//-----------------------------------------------------------------------
		// Δλの引き込み範囲（±40°）を逸脱した場合には、補正を行う
		//-----------------------------------------------------------------------
		  else if( Math.abs( delta_rm ) > 40.0 ) {
		    delta_rm = Calendar.Physics.normalizeAngle( delta_rm );
		  }

		//-----------------------------------------------------------------------
		// 時刻引数の補正値 Δt
		// delta_t = delta_rm * 29.530589 / 360.0;
		//-----------------------------------------------------------------------
		  delta_t1 = Math.floor(delta_rm * 29.530589 / 360.0);
		  delta_t2 = delta_rm * 29.530589 / 360.0;
		  delta_t2 -= delta_t1;

		//-----------------------------------------------------------------------
		// 時刻引数の補正
		// tm -= delta_t;
		//-----------------------------------------------------------------------
		  tm1 = tm1 - delta_t1;
		  tm2 = tm2 - delta_t2;
		  if(tm2 < 0.0){
		    tm2+=1.0;tm1-=1.0;
		  }

		//-----------------------------------------------------------------------
		// ループ回数が15回になったら、初期値 tm を tm-26 とする。
		//-----------------------------------------------------------------------
		  if(lc == 15 && Math.abs( delta_t1+delta_t2 ) > ( 1.0 / 86400.0 ) ){
		     tm1 = Math.floor( tm-26 );
		     tm2 = 0;
		  }

		//-----------------------------------------------------------------------
		// 初期値を補正したにも関わらず、振動を続ける場合には初期値を答えとして
		// 返して強制的にループを抜け出して異常終了させる。
		//-----------------------------------------------------------------------
		   else if( lc > 30 && Math.abs( delta_t1+delta_t2 ) > ( 1.0 / 86400.0 ) ){
		     tm1=tm;tm2=0;
		     break;
		   }
		}

		//-----------------------------------------------------------------------
		// 時刻引数を合成するのと、DT ==> JST 変換を行い、戻り値とする
		// （補正時刻=0.0sec と仮定して計算）
		//-----------------------------------------------------------------------

		return tm2+tm1+9.0/24.0;
	},
	className: "Calendar.TenpoCalendar"
};

/* ======================================================================
	Calendar/CalcJP.js
   ====================================================================== */
Calendar.Calc = {
	//-------------------------------------------------------------------------
	//
	//	名称	二十四節気判定判定
	//	書式	solarTermCheck (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、二十四節気を判定します。
	//				二十四節気日の場合     : 二十四節気日名を返す
	//				二十四節気日以外の場合 : nullを返す
	//				http://addinbox.sakura.ne.jp/sekki24_topic.htm
	//			[日] = INT(【Ｄ】 + (【Ａ】 × (year - 1900)) - INT((year - 1900) ÷ 4))
	//				【Ｄ】 21.4471 の整数部 21 は、1900年の春分が21日だったからです。
	//				【Ｄ】 21.4471 の小数以下の数字は、春分の瞬間の時間、何時何分何秒です。
	//						21.4471日＝21日の10時43分49秒　です。
	//				【Ａ】 0.242377 は 「 昔使われていた1年の日数 365.241294日 」 の
	//						小数点以下です。　要するに 毎年この端数（はすう）のぶん、
	//						日数が遅れてるのです。
	//			 この式は2099年まで有効です。
	//
	//-------------------------------------------------------------------------
	sterm_year : -1,	// solarTermCheck() で指定された year を設定。変更されるごとに更新
	sterm : null,		// solarTermCheck() で指定された year の二十四節気 の julianday を算出し、配列にして設定。変更されるごとに更新
	stermInfo : [
		//	月	二十四節気	【 Ｄ 】	【 Ａ 】	備 考
		//	--------------------------------------------------
		  [ 1	,"小寒"		,6.3811		,0.242778	,-1		,"寒の入りで、寒気がましてくる"								]	//年は[-1]
		, [ 1	,"大寒"		,21.1046	,0.242765	,-1		,"冷気が極まって、最も寒さがつのる"							]	//年は[-1]
		, [ 2	,"立春"		,4.8693		,0.242713	,-1		,"寒さも峠を越え、春の気配が感じられる"						]	//年は[-1]
		, [ 2	,"雨水"		,19.7062	,0.242627	,-1		,"陽気がよくなり、雪や氷が溶けて水になり、雪が雨に変わる"	]	//年は[-1]
		, [ 3	,"啓蟄"		,6.3968		,0.242512	, 0		,"冬ごもりしていた地中の虫がはい出てくる"					]
		, [ 3	,"春分"		,21.4471	,0.242377	, 0		,"太陽が真東から昇って真西に沈み、昼夜がほぼ等しくなる"		]
		, [ 4	,"清明"		,5.6280		,0.242231	, 0		,"すべてのものが生き生きとして、清らかに見える"				]
		, [ 4	,"穀雨"		,20.9375	,0.242083	, 0		,"穀物をうるおす春雨が降る"									]
		, [ 5	,"立夏"		,6.3771		,0.241945	, 0		,"夏の気配が感じられる"										]
		, [ 5	,"小満"		,21.9300	,0.241825	, 0		,"すべてのものがしだいにのびて天地に満ち始める"				]
		, [ 6	,"芒種"		,6.5733		,0.241731	, 0		,"稲や麦などの（芒のある）穀物を植える"						]
		, [ 6	,"夏至"		,22.2747	,0.241669	, 0		,"昼の長さが最も長くなる"									]
		, [ 7	,"小暑"		,8.0091		,0.241642	, 0		,"暑気に入り梅雨のあけるころ"								]
		, [ 7	,"大暑"		,23.7317	,0.241654	, 0		,"夏の暑さがもっとも極まるころ"								]
		, [ 8	,"立秋"		,8.4102		,0.241703	, 0		,"秋の気配が感じられる"										]
		, [ 8	,"処暑"		,24.0125	,0.241786	, 0		,"暑さがおさまるころ"										]
		, [ 9	,"白露"		,8.5186		,0.241898	, 0		,"しらつゆが草に宿る"										]
		, [ 9	,"秋分"		,23.8896	,0.242032	, 0		,"秋の彼岸の中日、昼夜がほぼ等しくなる"						]
		, [10	,"寒露"		,9.1414		,0.242179	, 0		,"秋が深まり野草に冷たい露がむすぶ"							]
		, [10	,"霜降"		,24.2487	,0.242328	, 0		,"霜が降りるころ"											]
		, [11	,"立冬"		,8.2396		,0.242469	, 0		,"冬の気配が感じられる"										]
		, [11	,"小雪"		,23.1189	,0.242592	, 0		,"寒くなって雨が雪になる"									]
		, [12	,"大雪"		,7.9152		,0.242689	, 0		,"雪がいよいよ降りつもってくる"								]
		, [12	,"冬至"		,22.6587	,0.242752	, 0		,"昼が一年中で一番短くなる"									]
	],
	solarTermCheck : function (year, month, day) {
		if(day < 1 || Calendar.Julian.dayMonth(year, month) < day) {
		//日付が不正
			console.log("[Calendar.Calc.solarTermCheck] error : "
				+ "parameter #3 日付( "+ day +" ) が不正. 1 ～ " + this.dayMonth(year, month)
			);
			return null;
		}

		if(Calendar.Calc.sterm_year != year) {
		//year が変更された場合、指定年の二十四節気情報の配列を更新
			Calendar.Calc.sterm_year = year;
			Calendar.Calc.sterm = new Array(Calendar.Calc.stermInfo.length);
			for(var	tt=0;tt<Calendar.Calc.stermInfo.length;tt++){
				var	D = Math.floor( Calendar.Calc.stermInfo[tt][2] + (Calendar.Calc.stermInfo[tt][3] * ((year+Calendar.Calc.stermInfo[tt][4]) - 1900)) - Math.floor(((year+Calendar.Calc.stermInfo[tt][4]) - 1900) / 4) );
				Calendar.Calc.sterm[tt] = {
					 julian    : Calendar.Julian.julianday( year, Calendar.Calc.stermInfo[tt][0], D )
					,stermName : Calendar.Calc.stermInfo[tt][1]
				}
			}
		}

		//指定日のjulianday
		var	p_julianday = Calendar.Julian.julianday(year, month, day);
		for(var	yy=0,len=Calendar.Calc.sterm.length;yy<len;yy++){
			if(	p_julianday == Calendar.Calc.sterm[yy].julian ) {
				//二十四節気名を返す
				return Calendar.Calc.sterm[yy].stermName;
			}
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	固定日の祝日判定 (private)
	//	書式	__check_holiday_1 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			http://ja.wikipedia.org/wiki/国民の祝日に関する法律
	//			http://www.asahi-net.or.jp/~CI5M-NMR/misc/equinox.html
	//			http://www.nao.ac.jp/faq/a0301.html
	//	注意
	//		JavaScript の Date を使用しているため、日時は、
	//		UTC の 1970 年 1 月 1 日 0 時からのみ有効です。
	//		Calendar.Julian.julianday()に置き換えれば、
	//		さらに過去も対象にできますが、...
	//
	//-------------------------------------------------------------------------
	holiday_1 : [],	//Fixed
	__check_holiday_1 : function (target_date) {

		if(!Calendar.Calc.holiday_1
		||  Calendar.Calc.holiday_1.length == 0) {
			return null;
		}

		for(var yy=0;yy<Calendar.Calc.holiday_1.length;yy++){
			if(Calendar.Calc.holiday_1[yy][1]) {
			//	開始日 - 終了日(つまり日の範囲) が設定されている場合
				if(	target_date.getTime() < Calendar.Calc.holiday_1[yy][0].getTime() ||
					Calendar.Calc.holiday_1[yy][1].getTime() < target_date.getTime() ) {
				//祝日対象期間ではない
					continue;
				}
			} else {
			//	期間の開始日だけ(つまり期間の終了日が開始日と同じである特定の１日)が設定されている場合
				if(	target_date.getTime() != Calendar.Calc.holiday_1[yy][0].getTime() ) {
				//祝日対象ではない
					continue;
				}
			}
			if(target_date.getMonth()+1 != Calendar.Calc.holiday_1[yy][2]
			||   target_date.getDate()  != Calendar.Calc.holiday_1[yy][3]) {
			//祝日対象の月ではない
				continue;
			}
			//祝日名を返す
			return Calendar.Calc.holiday_1[yy][4];
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	ハッピーマンデー（フローティングマンデー）の祝日判定 (private)
	//	書式	__check_holiday_2 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//
	//-------------------------------------------------------------------------
	holiday_2 : [],	//Happy Monday System
	__check_holiday_2 : function (target_date) {

		if(!Calendar.Calc.holiday_2
		||  Calendar.Calc.holiday_2.length == 0) {
			return null;
		}

		for(var yy=0;yy<Calendar.Calc.holiday_2.length;yy++){
			if(Calendar.Calc.holiday_2[yy][1]) {
			//	開始日 - 終了日(つまり日の範囲) が設定されている場合
				if(	target_date.getTime() < Calendar.Calc.holiday_2[yy][0].getTime() ||
					Calendar.Calc.holiday_2[yy][1].getTime() < target_date.getTime() ) {
				//祝日対象期間ではない
					continue;
				}
			} else {
			//	期間の開始日だけ(つまり期間の終了日が開始日と同じである特定の１日)が設定されている場合
				if(	target_date.getTime() != Calendar.Calc.holiday_2[yy][0].getTime() ) {
				//祝日対象ではない
					continue;
				}
			}
			if(target_date.getMonth()+1 != Calendar.Calc.holiday_2[yy][2]) {
			//祝日対象の月ではない
				continue;
			}
			var	holiday_2_date = Calendar.Julian.dateWeekNum(
				  target_date.getFullYear()
				, Calendar.Calc.holiday_2[yy][2]
				, Calendar.Calc.holiday_2[yy][4]
				, Calendar.Calc.holiday_2[yy][3]);
			if(	target_date.getMonth()+1 != holiday_2_date.getMonth()+1 ||
				target_date.getDate()    != holiday_2_date.getDate()) {
			//祝日対象ではない
				continue;
			}
			//祝日名を返す
			return Calendar.Calc.holiday_2[yy][5];
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	春分/秋分判定 (private)
	//	書式	__check_holiday_3 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//
	//-------------------------------------------------------------------------
	holiday_3 : [],
	__check_holiday_3 : function (target_date) {

		if(!Calendar.Calc.holiday_3
		||  Calendar.Calc.holiday_3.length == 0) {
			return null;
		}

		// 二十四節気判定判定
		var solarTerm = Calendar.Calc.solarTermCheck(
			  target_date.getFullYear()
			, target_date.getMonth()+1
			, target_date.getDate());
		if(!solarTerm) {
			return null;
		}
		// 二十四節気 の場合、対応する名称の登録を確認
		// 登録がある場合は、登録された名称を返す
		for(var yy=0;yy<Calendar.Calc.holiday_3.length;yy++){
			if(Calendar.Calc.holiday_3[yy][1]) {
			//	開始日 - 終了日(つまり日の範囲) が設定されている場合
				if(	target_date.getTime() < Calendar.Calc.holiday_3[yy][0].getTime() ||
					Calendar.Calc.holiday_3[yy][1].getTime() < target_date.getTime() ) {
				//祝日対象期間ではない
					continue;
				}
			} else {
			//	期間の開始日だけ(つまり期間の終了日が開始日と同じである特定の１日)が設定されている場合
				if(	target_date.getTime() != Calendar.Calc.holiday_3[yy][0].getTime() ) {
				//祝日対象ではない
					continue;
				}
			}
			if(solarTerm == Calendar.Calc.holiday_3[yy][2]) {
			//登録された名称を返す
				return Calendar.Calc.holiday_3[yy][3];
			}
		}
		return null;
	},
	__check_holiday_1_2_3 : function (target_date) {

		var	holiday = Calendar.Calc.__check_holiday_1(target_date);
		if(holiday != null) {	//祝日
		//祝日の場合
			return holiday;
		}
		var	holiday = Calendar.Calc.__check_holiday_2(target_date);
		if(holiday != null) {	//祝日
		//祝日の場合
			return holiday;
		}
		var	holiday = Calendar.Calc.__check_holiday_3(target_date);
		if(holiday != null) {	//祝日
		//祝日の場合
			return holiday;
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	振替休日(1)判定 (private)
	//	書式	__check_holiday_4 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、振替休日を判定します。
	//				振替休日の場合     : "振替休日"を返す
	//				振替休日以外の場合 : ブランクを返す
	//			1973年（昭和48年）4月12日 - 改正・施行。
	//  		  祝日が日曜日の場合はその翌日の月曜日を休日とする振替休日を
	//			  制定。
	//			http://ja.wikipedia.org/wiki/国民の祝日に関する法律
	//
	//-------------------------------------------------------------------------
	holiday_4 : [],
	__check_holiday_4 : function (target_date) {

		if(!Calendar.Calc.holiday_4
		||  Calendar.Calc.holiday_4.length == 0) {
			return null;
		}

		//
		//		日 月 火 水 木 金 土
		//		△ ▲
		//		  check日
		//		日が祝日の場合
		//		check日は日曜の振替休日

		// 当日が月曜以外の場合(つまり、前日が日曜以外の場合)
		var dayOfWeek = target_date.getDay();
		if(dayOfWeek != 1) {
		//振替休日にはならない
			return null;
		}
		//前日が日曜日

		var	holiday = this.__check_holiday_1_2_3(target_date);
		if(holiday != null) {	//祝日
		//祝日であるため振替休日対象ではない
			return null;
		}
		//祝日ではない

		//前日の日付を算出
		var	yesterday = new Date(target_date);
			yesterday.setDate(yesterday.getDate()-1);
		//前日の祝日判定
		var	holiday = this.__check_holiday_1_2_3(yesterday);
		if(holiday == null) {
		//前日は祝日ではない
			return null;
		}

		for(var yy=0;yy<Calendar.Calc.holiday_4.length;yy++){
			if(	target_date.getTime() < Calendar.Calc.holiday_4[yy][0].getTime() ||
				Calendar.Calc.holiday_4[yy][1].getTime() < target_date.getTime() ) {
			//振替休日対象期間ではない
				continue;
			}

			//振替休日名を返す
			return Calendar.Calc.holiday_4[yy][2];
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	国民の休日判定 (private)
	//	書式	__check_holiday_5 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、国民の休日を判定します。
	//				国民の休日の場合     : "国民の休日"を返す
	//				国民の休日以外の場合 : ブランクを返す
	//			1985年（昭和60年）12月27日 - 改正・施行。
	//			  2つの祝日に挟まれた平日を休日とする国民の休日を制定。
	//			  翌年より5月4日が毎年国民の休日となる（ただし、5月4日が
	//			  日曜日・月曜日（振替休日）となる場合を除く）。
	//			  1986年の5月4日は日曜日、1987年は憲法記念日の振替休日
	//			  だったため、第1回の「国民の休日」は1988年5月4日となった。
	//			http://ja.wikipedia.org/wiki/国民の祝日に関する法律
	//
	//-------------------------------------------------------------------------
	holiday_5 : [],
	__check_holiday_5 : function (target_date) {

		if(!Calendar.Calc.holiday_5
		||  Calendar.Calc.holiday_5.length == 0) {
			return null;
		}

		//
		//		日 月 火 水 木 金 土
		//		      △ ▲ △
		//				check日
		//		火,木が祝日の場合
		//		check日は国民の休日
		//

		//当日の祝日判定
		var	holiday = this.__check_holiday_1_2_3(target_date);
		if(holiday != null) {	//祝日
		//国民の休日対象ではない
			return null;
		}

		//前日の祝日判定
		var	yesterday = new Date(target_date);
			yesterday.setDate(yesterday.getDate()-1);
		var	yesterday_holiday = this.__check_holiday_1_2_3(yesterday);
		if(yesterday_holiday == null) {
		//前日が祝日ではない
			return null;
		}

		//翌日の祝日判定
		var	tomorrow = new Date(target_date);
			tomorrow.setDate(tomorrow.getDate()+1);
		var	tomorrow_holiday = this.__check_holiday_1_2_3(tomorrow);
		if(tomorrow_holiday == null) {
		//翌日が祝日ではない
			return null;
		}

		for(var yy=0;yy<Calendar.Calc.holiday_5.length;yy++){
			if(	target_date.getTime() < Calendar.Calc.holiday_5[yy][0].getTime() ||
				Calendar.Calc.holiday_5[yy][1].getTime() < target_date.getTime() ) {
			//国民の休日対象ではない
				continue;
			}

			//国民休日名を返す
			return Calendar.Calc.holiday_5[yy][2];
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	振替休日(2)判定 (private)
	//	書式	__check_holiday_6 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、振替休日を判定します。
	//				振替休日の場合     : "振替休日"を返す
	//				振替休日以外の場合 : ブランクを返す
	//			2005年（平成17年）5月20日 - 改正。
	//			2007年（平成19年）1月 1日 - 施行。
	//			  みどりの日を4月29日から5月4日に変更し、昭和の日（4月29日）を
	//			  制定。これにより5月4日が国民の休日でなくなる。
	//			  5月3日から5月5日が3日連続で祝日となったことに伴い、振替休日
	//			  と国民の休日についての規定を一部変更。連続する祝日のうち、
	//			  れか1日が日曜日と重なった場合は、最後の祝日の翌日が振替休日
	//			  となることが決まる。
	//			  これにより2008年（平成20年）にはじめて月曜日以外の振替休日が
	//			  生じた。
	//			http://ja.wikipedia.org/wiki/国民の祝日に関する法律
	//
	//-------------------------------------------------------------------------
	holiday_6 : [],
	__check_holiday_6 : function (target_date) {

		if(!Calendar.Calc.holiday_6
		||  Calendar.Calc.holiday_6.length == 0) {
			return null;
		}

		//
		//		日 月 火 水 木 金 土
		//		△ △ △ ▲
		//				check日
		//		日,月,火が連続で祝日の場合
		//		check日は日曜の振替休日
		//

		var	weekday = Calendar.Julian.weekday(
						  target_date.getFullYear()
						, target_date.getMonth()+1
						, target_date.getDate());
		if(weekday == 0) {
		//日曜日であるため振替休日対象ではない
			return null;
		}

		var	holiday = this.__check_holiday_1_2_3(target_date);
		if(holiday != null) {	//祝日
		//祝日であるため振替休日対象ではない
			return null;
		}

		var	dayBefore = new Date(target_date);
		var ii=0;
		for(ii=0;ii<7;ii++) {
		// 7日ほど連続する祝日を想定すればよい.7日MAXとする
		//日を遡って、祝日の間の曜日を算出している。
			//祝日判定
			dayBefore.setDate(dayBefore.getDate()-1);
			holiday = this.__check_holiday_1_2_3(dayBefore);
			if(holiday == null) {	//祝日以外
				return null;
			}
			var	dayBefore_weekday = Calendar.Julian.weekday(
							  dayBefore.getFullYear()
							, dayBefore.getMonth()+1
							, dayBefore.getDate());
			if(dayBefore_weekday == 0) {
			//日曜日が含まれている
				break;
			}
		}
		if(ii>=7) {
		//日曜日は無かった
			return null;
		}

		for(var yy=0;yy<Calendar.Calc.holiday_6.length;yy++){
			if(	target_date.getTime() < Calendar.Calc.holiday_6[yy][0].getTime() ||
				Calendar.Calc.holiday_6[yy][1].getTime() < target_date.getTime() ) {
			//振替休日対象期間ではない
				continue;
			}

			//振替休日名を返す
			return Calendar.Calc.holiday_6[yy][2];
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	__computus_paschalis (private)
	//	書式	__check_holiday_7 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	コンプトゥス.日付から、復活祭の日を計算します。
	//			メーウス・ジョーンズ・ブッチャーのグレゴリオ暦アルゴリズム
	//			https://ja.wikipedia.org/wiki/%E3%82%B3%E3%83%B3%E3%83%97%E3%83%88%E3%82%A5%E3%82%B9#%E3%82%A2%E3%83%AB%E3%82%B4%E3%83%AA%E3%82%BA%E3%83%A0%E8%A8%88%E7%AE%97%E6%96%B9%E5%BC%8F
	//
	//-------------------------------------------------------------------------
	__computus_paschalis : function (Y) {

		var	a = Y % 19;
		var	b = parseInt(Y / 100);
		var	c = Y % 100;
		var	d = parseInt(b / 4);
		var	e = b % 4;
		var	f = parseInt( (b + 8) / 25 );
		var	g = parseInt( (b - f + 1) / 3 );
		var	h = ( 19 * a + b - d - g + 15 ) % 30;
		var	i = parseInt( c / 4 );
		var	k = c % 4;
		var	L = ( 32 + 2 * e + 2 * i - h - k ) % 7;
		var	m = parseInt( (a + 11 * h + 22 * L ) / 451 );
		var	M = parseInt( (h + L - 7 * m + 114) / 31 );
		var	D = ( ( h + L - 7 * m + 114 ) % 31 ) + 1;

		return {year:Y, month:M, day:D, hour:0, min:0, sec:0};
	},

	//-------------------------------------------------------------------------
	//
	//	名称	復活祭(聖金曜日,復活祭月曜日)判定 (private)
	//	書式	__check_holiday_7 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			※ 欧州の復活祭月曜日、聖金曜日 の判定を行います。
	//				復活祭		:春分の日の後の最初の満月の次の日曜日
	//				聖金曜日	:復活祭前の金曜日
	//				復活祭月曜日:復活祭の翌日の月曜日
	//
	//-------------------------------------------------------------------------
	holiday_7 : [],	//Easter
	mardiGrasTm  : null,					//肥沃な火曜日
	ashWednesdayTm : null,					//灰の水曜日
	holyThursdayTm : null,					//聖木曜日
	goodFridayTm : null,					//聖金曜日
	holySaturdayTm : null,					//聖土曜日
	easterTm : null,						//復活祭(Easter)の日
	easterMondayTm : null,					//復活祭月曜日(復活祭の翌日の月曜日)(Easter Monday)の日
	__check_holiday_7 : function (target_date) {

		if(!Calendar.Calc.holiday_7
		||  Calendar.Calc.holiday_7.length == 0) {
			return null;
		}

		if( !this.easterTm || this.easterTm.year != target_date.getFullYear()) {
		// 指定された年の復活祭の日を求めていない

			this.easterTm = Calendar.Calc.__computus_paschalis(target_date.getFullYear());
			var	julianday = Calendar.Julian.julianday(
									  this.easterTm.year
									, this.easterTm.month
									, this.easterTm.day);

			//--------------------------------------
			//	聖土曜日(復活祭前の土曜日)の日を探す
			// ->復活祭前の日の1日前
			//--------------------------------------
			this.holySaturdayTm = Calendar.Julian.caldat(julianday-1);

			//--------------------------------------
			//	聖金曜日(復活祭前の金曜日)の日を探す
			// ->復活祭前の日の2日前
			//--------------------------------------
			this.goodFridayTm = Calendar.Julian.caldat(julianday-2);

			//--------------------------------------
			//	聖木曜日(復活祭前の木曜日)の日を探す
			// ->復活祭前の日の3日前
			//--------------------------------------
			this.holyThursdayTm = Calendar.Julian.caldat(julianday-3);

			//--------------------------------------
			//	灰の水曜日を探す
			// ->復活祭の46日前
			//--------------------------------------
			this.ashWednesdayTm = Calendar.Julian.caldat(julianday-46);

			//--------------------------------------
			//	肥沃な火曜日を探す
			// ->灰の水曜日の前日
			//--------------------------------------
			this.mardiGrasTm = Calendar.Julian.caldat(julianday-47);

			//--------------------------------------
			//	復活祭月曜日を探す
			// ->復活祭の翌日の月曜日
			//--------------------------------------
			this.easterMondayTm = Calendar.Julian.caldat(julianday+1);
		}

		if(	target_date.getFullYear() == this.easterTm.year
		&&	target_date.getMonth()+1 == this.easterTm.month
		&&	target_date.getDate() == this.easterTm.day) {
		//聖金曜日である
			for(var yy=0;yy<Calendar.Calc.holiday_7.length;yy++){
				if( Calendar.Calc.holiday_7[yy][2] == "復活祭") {
					//祝日名を返す
					return Calendar.Calc.holiday_7[yy][3];
				}
			}
		}

		if(	target_date.getFullYear() == this.holySaturdayTm.year
		&&	target_date.getMonth()+1 == this.holySaturdayTm.month
		&&	target_date.getDate() == this.holySaturdayTm.day) {
		//聖土曜日である
			for(var yy=0;yy<Calendar.Calc.holiday_7.length;yy++){
				if( Calendar.Calc.holiday_7[yy][2] == "聖土曜日") {
					//祝日名を返す
					return Calendar.Calc.holiday_7[yy][3];
				}
			}
		}

		if(	target_date.getFullYear() == this.goodFridayTm.year
		&&	target_date.getMonth()+1 == this.goodFridayTm.month
		&&	target_date.getDate() == this.goodFridayTm.day) {
		//聖金曜日である
			for(var yy=0;yy<Calendar.Calc.holiday_7.length;yy++){
				if( Calendar.Calc.holiday_7[yy][2] == "聖金曜日") {
					//祝日名を返す
					return Calendar.Calc.holiday_7[yy][3];
				}
			}
		}

		if(	target_date.getFullYear() == this.holyThursdayTm.year
		&&	target_date.getMonth()+1 == this.holyThursdayTm.month
		&&	target_date.getDate() == this.holyThursdayTm.day) {
		//聖木曜日である
			for(var yy=0;yy<Calendar.Calc.holiday_7.length;yy++){
				if( Calendar.Calc.holiday_7[yy][2] == "聖木曜日") {
					//祝日名を返す
					return Calendar.Calc.holiday_7[yy][3];
				}
			}
		}

		if(	target_date.getFullYear() == this.ashWednesdayTm.year
		&&	target_date.getMonth()+1 == this.ashWednesdayTm.month
		&&	target_date.getDate() == this.ashWednesdayTm.day) {
		//灰の水曜日である
			for(var yy=0;yy<Calendar.Calc.holiday_7.length;yy++){
				if( Calendar.Calc.holiday_7[yy][2] == "灰の水曜日") {
					//祝日名を返す
					return Calendar.Calc.holiday_7[yy][3];
				}
			}
		}

		if(	target_date.getFullYear() == this.mardiGrasTm.year
		&&	target_date.getMonth()+1 == this.mardiGrasTm.month
		&&	target_date.getDate() == this.mardiGrasTm.day) {
		//灰の水曜日である
			for(var yy=0;yy<Calendar.Calc.holiday_7.length;yy++){
				if( Calendar.Calc.holiday_7[yy][2] == "肥沃な火曜日") {
					//祝日名を返す
					return Calendar.Calc.holiday_7[yy][3];
				}
			}
		}

		if(	target_date.getFullYear() == this.easterMondayTm.year
		&&	target_date.getMonth()+1 == this.easterMondayTm.month
		&&	target_date.getDate() == this.easterMondayTm.day) {
		//復活祭月曜日である
			for(var yy=0;yy<Calendar.Calc.holiday_7.length;yy++){
				if( Calendar.Calc.holiday_7[yy][2] == "復活祭月曜日") {
					//祝日名を返す
					return Calendar.Calc.holiday_7[yy][3];
				}
			}
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	米 振替休日判定 (private)
	//	書式	__check_holiday_8 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、振替休日を判定します。
	//				振替休日の場合     : "振替休日"を返す
	//				振替休日以外の場合 : ブランクを返す
	//			アメリカなど
	//
	//-------------------------------------------------------------------------
	holiday_8 : [],
	__check_holiday_8 : function (target_date) {

		if(!Calendar.Calc.holiday_8
		||  Calendar.Calc.holiday_8.length == 0) {
			return null;
		}

		var	weekday = Calendar.Julian.weekday(
						  target_date.getFullYear()
						, target_date.getMonth()+1
						, target_date.getDate());
		if(weekday == 0) {
		//日曜日であるため振替休日対象ではない
			return null;
		}else
		if(weekday == 6) {
		//日曜日であるため振替休日対象ではない
			return null;
		}

		var	holiday = this.__check_holiday_1_2_3(target_date);
		if(holiday != null) {	//祝日
		//祝日であるため振替休日対象ではない
			return null;
		}

		var	non_holiday = false;

		//
		//		日 月 火 水 木 金 土
		//		△ △ △ ▲
		//				check日
		//		日,月,火が連続で祝日の場合
		//		check日は日曜の振替休日
		//
		var	dayBefore = new Date(target_date);
		for(var ii=0;ii<7;ii++) {
		// 7日ほど連続する祝日を想定すればよい.7日MAXとする
		//日を遡って、祝日の間の曜日を算出している。
			//祝日判定
			dayBefore.setDate(dayBefore.getDate()-1);
			holiday = this.__check_holiday_1_2_3(dayBefore);
			if(holiday == null) {	//祝日以外
				break;
			}
			var	dayBefore_weekday = Calendar.Julian.weekday(
							  dayBefore.getFullYear()
							, dayBefore.getMonth()+1
							, dayBefore.getDate());
			if(dayBefore_weekday == 0) {
			//日曜日が含まれている
				non_holiday = true;
				break;
			}
		}

		if(non_holiday == false) {
		//振替休日は無かった
			//
			//		日 月 火 水 木 金 土
			//				 ▲ △ △ △
			//				check日
			//		木,金,土が連続で祝日の場合
			//		check日は土曜の振替休日
			//
			var	dayAfter = new Date(target_date);
			for(var ii=0;ii<7;ii++) {
			// 7日ほど連続する祝日を想定すればよい.7日MAXとする
			//日を辿って、祝日の間の曜日を算出している。
				//祝日判定
				dayAfter.setDate(dayAfter.getDate()+1);
				holiday = this.__check_holiday_1_2_3(dayAfter);
				if(holiday == null) {	//祝日以外
					break;
				}
				var	dayAfter_weekday = Calendar.Julian.weekday(
								  dayAfter.getFullYear()
								, dayAfter.getMonth()+1
								, dayAfter.getDate());
				if(dayAfter_weekday == 6) {
				//土曜日が含まれている
					non_holiday = true;
					break;
				}
			}
		}

		if(non_holiday == true) {
		//振替休日であった

			for(var yy=0;yy<Calendar.Calc.holiday_8.length;yy++){
				if(	target_date.getTime() < Calendar.Calc.holiday_8[yy][0].getTime() ||
					Calendar.Calc.holiday_8[yy][1].getTime() < target_date.getTime() ) {
				//振替休日対象期間ではない
					continue;
				}

				//振替休日名を返す
				return Calendar.Calc.holiday_8[yy][2];	//振替休日
			}
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	欧州 振替休日判定 (private)
	//	書式	__check_holiday_9 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、振替休日を判定します。
	//				振替休日の場合     : "振替休日"を返す
	//				振替休日以外の場合 : ブランクを返す
	//			欧州など
	//
	//-------------------------------------------------------------------------
	holiday_9 : [],
	__check_holiday_9 : function (target_date) {

		if(!Calendar.Calc.holiday_9
		||  Calendar.Calc.holiday_9.length == 0) {
			return null;
		}

		var	weekday = Calendar.Julian.weekday(
						  target_date.getFullYear()
						, target_date.getMonth()+1
						, target_date.getDate());
		if(weekday == 0) {
		//日曜日であるため振替休日対象ではない
			return null;
		}else
		if(weekday == 6) {
		//日曜日であるため振替休日対象ではない
			return null;
		}

		var	holiday = this.__check_holiday_1_2_3(target_date);
		if(holiday != null) {	//祝日
		//祝日であるため振替休日対象ではない
			return null;
		}

		var	non_holiday = false;

		//
		//		日 月 火 水 木 金 土
		//		△ △ △ ▲
		//				check日
		//		日,月,火が連続で祝日の場合
		//		check日は日曜の振替休日
		//
		//		日 月 火 水 木 金 土
		//		                  △
		//		日 月 火 水 木 金 土
		//		   △ △ ▲
		//				check日
		//		土,月,火が連続で祝日の場合
		//		check日は土曜の振替休日
		//
		//		日 月 火 水 木 金 土
		//		                  △
		//		日 月 火 水 木 金 土
		//		△ △ △ ▲ ▲
		//				    check日
		//		土,日,月,火が連続で祝日の場合
		//		check日は土,日曜の振替休日
		//
		var	holiday_count = 0;
		var	dayBefore = new Date(target_date);
		for(var ii=0;ii<7;ii++) {
		// 日を土曜まで遡って、祝日の間の曜日を算出している。
			//祝日判定
			dayBefore.setDate(dayBefore.getDate()-1);
			holiday = this.__check_holiday_1_2_3(dayBefore);
			if(holiday != null) {	//祝日
				holiday_count++;
			}
			var	dayBefore_weekday = Calendar.Julian.weekday(
							  dayBefore.getFullYear()
							, dayBefore.getMonth()+1
							, dayBefore.getDate());
			if(dayBefore_weekday == 0) {
				if(holiday_count > ii) {
				//日曜日が祝日に含まれている
					non_holiday = true;
					break;
				}
			}else
			if(dayBefore_weekday == 6) {
				if(holiday_count > 0 && holiday_count >= ii) {
				//土曜日が祝日に含まれている
					non_holiday = true;
					break;
				}
				// 土曜まで遡ったら終了
				break;
			}
		}

		if(non_holiday == true) {
		//振替休日であった

			for(var yy=0;yy<Calendar.Calc.holiday_9.length;yy++){
				if(	target_date.getTime() < Calendar.Calc.holiday_9[yy][0].getTime() ||
					Calendar.Calc.holiday_9[yy][1].getTime() < target_date.getTime() ) {
				//振替休日対象期間ではない
					continue;
				}

				//振替休日名を返す
				return Calendar.Calc.holiday_9[yy][2];	//振替休日
			}
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	行政機関の休日に関する法律判定 (private)
	//	書式	__check_holiday_10 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			処理は __check_holiday_1 と同じである
	//
	//-------------------------------------------------------------------------
	holiday_10 : [],	//Fixed
	__check_holiday_10 : function (target_date) {

		if(!Calendar.Calc.holiday_10
		||  Calendar.Calc.holiday_10.length == 0) {
			return null;
		}

		//--------------------------------------
		//	特定日の休日かの判定
		//--------------------------------------

		for(var yy=0;yy<Calendar.Calc.holiday_10.length;yy++){
			if(Calendar.Calc.holiday_10[yy][1]) {
			//	開始日 - 終了日(つまり日の範囲) が設定されている場合
				if(	target_date.getTime() < Calendar.Calc.holiday_10[yy][0].getTime() ||
					Calendar.Calc.holiday_10[yy][1].getTime() < target_date.getTime() ) {
				//祝日対象期間ではない
					continue;
				}
			} else {
			//	期間の開始日だけ(つまり期間の終了日が開始日と同じである特定の１日)が設定されている場合
				if(	target_date.getTime() != Calendar.Calc.holiday_10[yy][0].getTime() ) {
				//祝日対象ではない
					continue;
				}
			}
			if(target_date.getMonth()+1 != Calendar.Calc.holiday_10[yy][2]
			||   target_date.getDate()  != Calendar.Calc.holiday_10[yy][3]) {
			//祝日対象の月ではない
				continue;
			}
			//祝日名を返す
			return Calendar.Calc.holiday_10[yy][4];
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	基準となる祝日のＮ日後、Ｎ日前の祝日判定 (private)
	//	書式	__check_holiday_11 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//
	//			　感謝祭の次の日のブラックフライデー を求めるときに使用する。
	//			復活祭に関する祝日でも使えなくはないが、復活祭関連の祝日は
	//			holiday_7 で扱うためここではそれ以外の祝日を扱うようにする。
	//
	//			　基準となる祝日名は通常の祝日名を使用するが、
	//			祝日ではい"ただの基準名"を使用することもできる。
	//			その場合、必ず祝日名に "(no-display)" を含めるようにする。
	//			例えば、感謝祭の場合
	//				"Thanksgiving Day(no-display)"
	//			とします。"(no-display)"が含まれた祝日名は出力文字としない
	//			処理にしているため、カレンダーに表示されることはありません。
	//
	//			　祝日の定義は大きく(祝日と行事)(*1)２つあります。
	//				holidayCheck    で使用する holiday_N[]
	//				seasonFestCheck で使用する seasonFest_N[]
	//			それぞれ排他的で共通のチェック関数を使用しますが、祝日名は
	//			参照できません。
	//			感謝祭は祝日(holiday_Nで定義)ですが、ブラックフライデー
	//			は行事(seasonFest_Nで定義)です。
	//			そのため、seasonFest_Nで定義している"Black Friday"の行事日を
	//			求めるために holiday_Nで定義している "Thanksgiving Day"を
	//			参照することができません。そこで、seasonFest_N に
	//			"Thanksgiving Day(no-display)" を定義して、"Black Friday"の
	//			算出に利用します。 "Thanksgiving Day(no-display)" は
	//			"(no-display)" を含むため、表示用に出力されません。
	//			(*1)祝日と行事を扱いますが、本ソースでは両方を指す用語として
	//				代表して"祝日"と表現することが多々あります。
	//
	//-------------------------------------------------------------------------
	holiday_11 : [],	//Easter
	holiday_11_Date : null,
	__check_holiday_11 : function (target_date) {

		if(!Calendar.Calc.holiday_11
		||  Calendar.Calc.holiday_11.length == 0) {
			return null;
		}

		if( !this.holiday_11_Date || this.holiday_11_Date.getFullYear() != target_date.getFullYear()) {
		// 対称年の祝日を求めていない場合

			for(var yy=0;yy<Calendar.Calc.holiday_11.length;yy++){
			// 求める祝日の日付(Date エリア)を初期化
				Calendar.Calc.holiday_11[yy][4] = null;
			}

			// 対称年の1月1日から調査する
			for(this.holiday_11_Date = new Date(target_date.getFullYear(), 1-1, 1);
					this.holiday_11_Date.getFullYear() == target_date.getFullYear();
							this.holiday_11_Date.setDate(this.holiday_11_Date.getDate()+1)) {
			// +1日して繰り返しすべての祝日を求める。
				var	allCalc = false;
				//祝日判定
				var	holiday = this.__check_holiday_1_2_3(this.holiday_11_Date);
				if(holiday != null) {
				//祝日の場合
					allCalc = true;
					for(var yy=0;yy<Calendar.Calc.holiday_11.length;yy++){
						if( Calendar.Calc.holiday_11[yy][2] == holiday) {
							//祝日名を返す
							Calendar.Calc.holiday_11[yy][4] = new Date(this.holiday_11_Date);
							Calendar.Calc.holiday_11[yy][4].setDate(this.holiday_11_Date.getDate()+Calendar.Calc.holiday_11[yy][3]);
						}
						if(Calendar.Calc.holiday_11[yy][4] == null) {
							allCalc = false;
						}
					}
				}
				if(allCalc == true) {
				// すべての祝日を算出したため、終了
					break;
				}
			}
			this.holiday_11_Date.setFullYear(target_date.getFullYear());
		}

		for(var yy=0;yy<Calendar.Calc.holiday_11.length;yy++){
			if(Calendar.Calc.holiday_11[yy][4]) {
				if(	target_date.getFullYear() == Calendar.Calc.holiday_11[yy][4].getFullYear()
				&&	target_date.getMonth()+1 == Calendar.Calc.holiday_11[yy][4].getMonth()+1
				&&	target_date.getDate() == Calendar.Calc.holiday_11[yy][4].getDate()) {
					//祝日名を返す
					return Calendar.Calc.holiday_11[yy][5];
				}
			}
		}
		return null;
	},

	//=========================================================================

	//-------------------------------------------------------------------------
	//
	//	名称	祝日判定 (public)
	//	書式	holidayCheck (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : nullを返す
	//
	//		チェックを行う休日リストを予め設定しておくことが必要です。
	//			Calendar.Calc.holiday_1～Calendar.Calc.holiday_9
	//
	//-------------------------------------------------------------------------
	holidayCheck : function (year, month, day) {
		if(day < 1 || Calendar.Julian.dayMonth(year, month) < day) {
		//日付が不正
			console.log("[Calendar.CalcJP.holidayCheck] error : "
				+ "parameter #3 日付( "+ day +" ) が不正. 1 ～ " + this.dayMonth(year, month)
			);
			return null;
		}

		var	target_date = new Date(year, month-1, day);

		// 祝日は同じ日に重なることは無い。
		// ここで想定しているのは、JSとUSの祝日定義を合わせて使用する場合など
		// この場合は振替休日の定義は使用できないが...
		var	ary = [];

		//固定日の祝日判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_1(target_date);
		if(holiday != null) {	//祝日
			ary.push(holiday);
		}
		//第ＮＷ曜日祝日の判定 (ハッピーマンデー（フローティングマンデー）の祝日判定) (private)
		var	holiday = Calendar.Calc.__check_holiday_2(target_date);
		if(holiday != null) {	//祝日
			ary.push(holiday);
		}
		//春分/秋分判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_3(target_date);
		if(holiday != null) {	//春分/秋分
			ary.push(holiday);
		}
		//振替休日(1)判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_4(target_date);
		if(holiday != null) {	//振替休日
			ary.push(holiday);
		}
		//国民の休日判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_5(target_date);
		if(holiday != null) {	//国民の休日
			ary.push(holiday);
		}
		//振替休日(2)判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_6(target_date);
		if(holiday != null) {	//振替休日
			ary.push(holiday);
		}
		//復活祭(聖金曜日,復活祭月曜日)判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_7(target_date);
		if(holiday != null) {	//復活祭
			ary.push(holiday);
		}
		//米 振替休日判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_8(target_date);
		if(holiday != null) {	//振替休日
			ary.push(holiday);
		}
		//欧州 振替休日判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_9(target_date);
		if(holiday != null) {	//振替休日
			ary.push(holiday);
		}
		//行政機関の祝日判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_10(target_date);
			if(holiday != null) {	//行政機関の祝日(振替休日は無い)
			ary.push(holiday);
		}
		//基準となる祝日のＮ日後、Ｎ日前の祝日判定 (private)
		var	holiday = Calendar.Calc.__check_holiday_11(target_date);
		if(holiday != null) {	//振替休日
			ary.push(holiday);
		}
		ary = ary.filter(hd => hd.indexOf("(no-display)") == -1);
		return (ary.length == 0 ? null : ary);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	節句判定
	//	書式	seasonalFestivalCheck (月<1-12>) (日<1-31>)
	//	機能	日付から、節句を判定します。
	//				節句の場合     : 節句名を返す
	//				節句以外の場合 : nullを返す
	//
	//		チェックを行う休日リストを予め設定しておくことが必要です。
	//			Calendar.Calc.holiday_1～Calendar.Calc.holiday_9
	//
	//-------------------------------------------------------------------------
	seasonFestCheck : function (year, month, day) {
		if(day < 1 || Calendar.Julian.dayMonth(year, month) < day) {
		//日付が不正
			console.log("[Calendar.CalcJP.seasonFestCheck] error : "
				+ "parameter #3 日付( "+ day +" ) が不正. 1 ～ " + this.dayMonth(year, month)
			);
			return null;
		}

		var	target_date = new Date(year, month-1, day);

		var	ary = [];

		//固定日の祝日判定 (private)
		var	seasonFest = Calendar.Calc.__check_holiday_1(target_date);
		if(seasonFest != null) {	//行事
			ary.push(seasonFest);
		}
		//第ＮＷ曜日祝日の判定 (private)
		var	seasonFest = Calendar.Calc.__check_holiday_2(target_date);
		if(seasonFest != null) {	//行事
			ary.push(seasonFest);
		}
		//春分/秋分判定 (private)
		var	seasonFest = Calendar.Calc.__check_holiday_3(target_date);
		if(seasonFest != null) {	//行事
			ary.push(seasonFest);
		}
		//復活祭(聖金曜日,復活祭月曜日)判定 (private)
		var	seasonFest = Calendar.Calc.__check_holiday_7(target_date);
		if(seasonFest != null) {	//行事
			ary.push(seasonFest);
		}
		//基準となる祝日のＮ日後、Ｎ日前の祝日判定 (private)
		var	seasonFest = Calendar.Calc.__check_holiday_11(target_date);
		if(seasonFest != null) {	//行事
			ary.push(seasonFest);
		}
		ary = ary.filter(sf => sf.indexOf("(no-display)") == -1);
		return (ary.length == 0 ? null : ary);
	},
	className: "Calendar.Calc"
};
/* ======================================================================
	Calendar/CalcJP.js
   ====================================================================== */
Calendar.CalcJP = {
	//-------------------------------------------------------------------------
	//
	//	名称	日本の祝日(Federal Holiday)判定
	//	書式	__check_holiday_1 (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			春分の日・秋分の日の日付が書かれた「暦要項（れきようこう）」が
	//			官報に掲載されることによって、正式決定となります。
	//			https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html
	//			https://www.nao.ac.jp/faq/a0301.html
	//			http://ja.wikipedia.org/wiki/国民の祝日に関する法律
	//
	//-------------------------------------------------------------------------
	holidayCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcJP.holiday_1;
		Calendar.Calc.holiday_2 = Calendar.CalcJP.holiday_2;
		Calendar.Calc.holiday_3 = Calendar.CalcJP.holiday_3;
		Calendar.Calc.holiday_4 = Calendar.CalcJP.holiday_4;
		Calendar.Calc.holiday_5 = Calendar.CalcJP.holiday_5;
		Calendar.Calc.holiday_6 = Calendar.CalcJP.holiday_6;
		Calendar.Calc.holiday_7 = [];
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];	//Calendar.CalcJP.holiday_10;
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.holidayCheck(year, month, day);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	節句判定
	//	書式	seasonalFestivalCheck (月<1-12>) (日<1-31>)
	//	機能	日付から、節句を判定します。
	//				節句の場合     : 節句名を返す
	//				節句以外の場合 : nullを返す
	//
	//-------------------------------------------------------------------------
	seasonFestCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcJP.seasonFest_1;
		Calendar.Calc.holiday_2 = [];
		Calendar.Calc.holiday_3 = [];
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = [];
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];

		var	ary = [];
		var	seasonFest = Calendar.Calc.seasonFestCheck(year, month, day);
		if(seasonFest != null) {	//行事
			ary = seasonFest;
		}
		var	seasonFest = Calendar.Calc.solarTermCheck(year, month, day);
		if(seasonFest != null) {	//行事
			ary.push(seasonFest);
		}
		return (ary.length == 0 ? null : ary);
	},
	className: "Calendar.CalcJP"
};

Calendar.CalcJP.holiday_1 = [
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			明治5年11月9日(1872年12月9日)
	//  		  太政官布告第337号(改暦ノ布告)　新暦(太陽暦)の採用を定める
	//			  (明治5年12月3日＝明治6年1月1日として施行)
	//			*明治6年1月4日(1873年1月4日)
	//  		  太政官布告第1号(五節ヲ廃シ祝日ヲ定ム)　神武天皇即位日と
	//			  天長節を祝日と定める
	//				 1月29日(明治6年の旧暦1月 1日)…神武天皇即位日
	//				11月11日(明治6年の旧暦9月22日)…天長節
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*明治6年3月7日(1873年3月7日)
	//  		  太政官布告第91号　神武天皇即位日を紀元節と改称
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*明治6年7月20日(1873年7月20日)
	//  		  太政官布告第258号　紀元節・天長節の日付を改定
	//				 2月11日…紀元節　神武天皇即位日の辛酉年庚寅月庚辰日(旧暦1月1日)
	//								  を紀元前660年2月11日としたため
	//				11月 3日…天長節　明治天皇誕生日の嘉永5年9月22日＝1852年11月3日
	//								  のため
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*明治6年(1873年)10月14日
	//  		  太政官布告第344号(年中祭日祝日ノ休暇日ヲ定ム)　祝日3日＋祭日5日
	//				明治6年(1873年)10月14日、太政官布告「年中祭日祝日ノ休暇日
	//				ヲ定ム」が定められます。
	//				この布告は大正元年(1912年)9月4日の勅令「休日ニ関スル件」
	//				によって廃止されるまで続き、勅令「休日ニ関スル件」は昭和23年
	//				(1948年)7月20日の法律「国民の祝日に関する法律」(祝日法)に
	//				よって廃止されるまで続きます。
	//				ここからは「年中祭日祝日ノ休暇日ヲ定ム」「休日ニ関スル件」
	//				「国民の祝日に関する法律」それぞれで定められた祝日・祭日の
	//				変遷をみてみましょう。
	//				 1月 3日…元始祭　　　(祭日)
	//				 1月 5日…新年宴会　　(祝日)
	//				 1月30日…孝明天皇祭　(祭日)
	//				 2月11日…紀元節　　　(祝日)
	//				 4月 3日…神武天皇祭　(祭日)
	//				 9月17日…神嘗祭　　　(祭日)
	//				11月 3日…天長節　　　(祝日)
	//				11月23日…新嘗祭　　　(祭日)
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1873,10-1,14),new Date(1912, 9-1, 3), 1, 3,"元始祭"			]
		, [new Date(1873,10-1,14),new Date(1912, 9-1, 3), 1, 5,"新年宴会"		]
		, [new Date(1873,10-1,14),new Date(1912, 9-1, 3), 1,30,"孝明天皇祭"		]
		, [new Date(1873,10-1,14),new Date(1912, 9-1, 3), 2,11,"紀元節"			]
		, [new Date(1873,10-1,14),new Date(1912, 9-1, 3), 4, 3,"神武天皇祭"		]
		, [new Date(1873,10-1,14),new Date(1879, 7-1, 4), 9,17,"神嘗祭"			]
		, [new Date(1873,10-1,14),new Date(1912, 9-1, 3),11, 3,"天長節"			]
		, [new Date(1873,10-1,14),new Date(1912, 9-1, 3),11,23,"新嘗祭"			]
	//			*明治11年(1878年)6月5日
	//  		  太政官布告第23号(改正)　祝日3日＋祭日7日
	//				春分日……春季皇霊祭　(祭日)　※追加
	//				秋分日……秋季皇霊祭　(祭日)　※追加
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*明治12年(1879年)7月5日
	//  		  太政官布告第27号(改正)　祝日3日＋祭日7日
	//				10月17日…神嘗祭　　　(祭日)　※9月17日から変更
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		, [new Date(1879, 7-1, 5),new Date(1912, 9-1, 3),10,17,"神嘗祭"			]
	//			*大正元年(1912年)9月4日
	//  		  勅令第19号(休日ニ関スル件)　祝日3日＋祭日7日
	//				 1月 3日…元始祭　　　(祭日)
	//				 1月 5日…新年宴会　　(祝日)
	//				 2月11日…紀元節　　　(祝日)
	//				  春分日…春季皇霊祭　(祭日)
	//				 4月 3日…神武天皇祭　(祭日)
	//				 7月30日…明治天皇祭　(祭日)　※1月30日の孝明天皇祭から変更(先帝祭)
	//				 8月31日…天長節　　　(祝日)　※11月3日から変更
	//				  秋分日…秋季皇霊祭　(祭日)
	//				10月17日…神嘗祭　　　(祭日)
	//				11月23日…新嘗祭　　　(祭日)
	//			  消えた天長節--1912年
	//				明治45年(1912年)7月30日、明治天皇が崩御しました。
	//				この年の天長節は11月3日の予定でしたが、その約2ヶ月前
	//				の9月4日の勅令「休日ニ関スル件」で太政官布告「年中祭日
	//				祝日ノ休暇日ヲ定ム」が廃止され、天長節は8月31日に変更
	//				されました。
	//				これにより、1912年11月3日は天長節ではなくなりました。
	//				一方、天長節が8月31日に変更されたのは9月4日のことです
	//				から、その4日前の1912年8月31日はまだ天長節ではありませ
	//				んでした。したがって、1912年は明治天皇の誕生日にあたる
	//				11月3日も、大正天皇の誕生日にあたる8月31日も、どちらも
	//				天長節ではありませんでした。両天皇の誕生日と法改正の
	//				タイミングによって、1912年は天長節が消えてしまったのです。
	//				なお、明治天皇の誕生日にあたる11月3日は、大正時代は平日
	//				でした。
	//				11月3日が明治節という祝日とされるのは、明治60年にあたる
	//				昭和2年(1927年)のことです。
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		, [new Date(1912, 9-1, 4),new Date(1948, 7-1,19), 1, 3,"元始祭"			]
		, [new Date(1912, 9-1, 4),new Date(1948, 7-1,19), 1, 5,"新年宴会"		]
		, [new Date(1912, 9-1, 4),new Date(1948, 7-1,19), 2,11,"紀元節"			]
		, [new Date(1912, 9-1, 4),new Date(1948, 7-1,19), 4, 3,"神武天皇祭"		]
		, [new Date(1912, 9-1, 4),new Date(1927, 3-1, 3), 7,30,"明治天皇祭"		]
		, [new Date(1912, 9-1, 4),new Date(1927, 3-1, 3), 8,31,"天長節"			]
		, [new Date(1912, 9-1, 4),new Date(1948, 7-1,19),10,17,"神嘗祭"			]
		, [new Date(1912, 9-1, 4),new Date(1948, 7-1,19),11,23,"新嘗祭"			]
	//			*大正2年(1913年)7月16日
	//  		  勅令第259号(改正)　祝日4日＋祭日7日
	//				10月31日…天長節祝日　(祝日)　※追加
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		, [new Date(1913, 7-1,16),new Date(1948, 7-1,19),10,31,"天長節祝日"		]
	//			*昭和2年(1927年)3月4日
	//  		  勅令第25号(改正)　祝日4日＋祭日7日
	//				4月29日 …天長節　　　(祝日)　※8月31日から変更
	//				11月3日 …明治節　　　(祝日)　※追加
	//				12月25日…大正天皇祭　(祭日)　※7月30日の明治天皇祭から変更(先帝祭)
		, [new Date(1927, 3-1, 4),new Date(1948, 7-1,19), 4,29,"天長節"			]
		, [new Date(1927, 3-1, 4),new Date(1948, 7-1,19),11, 3,"明治節"			]
		, [new Date(1927, 3-1, 4),new Date(1948, 7-1,19),12,25,"大正天皇祭"		]
	//  		  法令で休日とはされていない祝日・祭日
	//  		  ところで、法令(「年中祭日祝日ノ休暇日ヲ定ム」「休日ニ関スル件」)で
	//			  休日と定められた日をみてみると、1月1日の四方節(四方拝)がないことに
	//			  お気付きかと思います。
	//  		  四方節は紀元節・天長節・明治節とともに四大節の1つに数えられています
	//			  が、実は法令で定められた休日ではなく、年始の習慣としての休日でした。
	//			*昭和23年(1948年)7月20日
	//  		  法律第178号(国民の祝日に関する法律)　9日
	//				 1月 1日…元日
	//				 1月15日…成人の日
	//				  春分日…春分の日
	//				 4月29日…天皇誕生日
	//				 5月 3日…憲法記念日
	//				 5月 5日…こどもの日
	//				  秋分日…秋分の日
	//				11月 3日…文化の日
	//				11月23日…勤労感謝の日
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			http://ja.wikipedia.org/wiki/国民の祝日に関する法律
	//			http://www.asahi-net.or.jp/~CI5M-NMR/misc/equinox.html
	//			http://www.nao.ac.jp/faq/a0301.html
		, [new Date(1948, 7-1,20),new Date(9999,12-1,31), 1, 1,"元日"			]
		, [new Date(1948, 7-1,20),new Date(1999,12-1,31), 1,15,"成人の日"		]
		, [new Date(1948, 7-1,20),new Date(1989, 2-1,16), 4,29,"天皇誕生日"		]
		, [new Date(1948, 7-1,20),new Date(9999,12-1,31), 5, 3,"憲法記念日"		]
		, [new Date(1948, 7-1,20),new Date(9999,12-1,31), 5, 5,"こどもの日"		]
		, [new Date(1948, 7-1,20),new Date(9999,12-1,31),11, 3,"文化の日"		]
		, [new Date(1948, 7-1,20),new Date(9999,12-1,31),11,23,"勤労感謝の日"	]
	//			*昭和41年(1966年)6月25日
	//  		  法律第86号(改正)　12日
	//				 2月11日…建国記念の日　※追加　日付は「建国記念の日となる日を定める政令」に基づく
	//				 9月15日…敬老の日　※追加
	//				10月10日…体育の日　※追加
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		, [new Date(1966, 6-1,25),new Date(9999,12-1,31), 2,11,"建国記念の日"	]
		, [new Date(1966, 6-1,25),new Date(2002,12-1,31), 9,15,"敬老の日"		]
		, [new Date(1966, 6-1,25),new Date(1999,12-1,31),10,10,"体育の日"		]
	//			*昭和48年(1973年)4月12日
	//  		  法律第10号(改正)　12日
	//				いわゆる「振替休日」(祝日が日曜にあたるとき翌日を休日とする)制度はじまる
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*昭和60年(1985年)12月27日
	//  		  法律第103号(改正)　12日
	//				いわゆる「国民の休日」(祝日と祝日に挟まれた日を休日とする)制度はじまる
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*平成元年(1989年)2月17日
	//  		  法律第5号(改正)　13日
	//				 4月29日…みどりの日　※追加
	//				12月23日…天皇誕生日　※4月29日から変更
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		, [new Date(1989, 2-1,17),new Date(2019, 4-1,30),12,23,"天皇誕生日"		]
		, [new Date(1989, 2-1,17),new Date(2006,12-1,31), 4,29,"みどりの日"		]
	//			*平成7年(1995年)3月8日
	//  		  法律第22号(改正)　14日
	//				  7月20日…海の日　※平成8年(1996年)より追加
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		, [new Date(1996, 1-1, 1),new Date(2002,12-1,31), 7,20,"海の日"			]
	//			*平成10年(1998年)10月21日
	//  		  法律第141号(改正)　14日
	//				   1月第2月曜日…成人の日　※平成12年(2000年)より日付変更
	//				  10月第2月曜日…体育の日　※平成12年(2000年)より日付変更
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*平成13年(2001年)6月22日
	//  		  法律第59号(改正)　14日
	//				   7月第3月曜日…海の日　　※平成15年(2003年)より日付変更
	//				   9月第3月曜日…敬老の日　※平成15年(2003年)より日付変更
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*平成17年(2005年)5月20日
	//  		  法律第43号(改正)　15日
	//				   4月29日…昭和の日　　※平成19年(2007年)より追加
	//				   5月 4日…みどりの日　※平成19年(2007年)より日付変更
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
	//			*平成26年(2014年)
	//  		  法律第43号(改正)
	//				   8月11日…山の日　　　※平成28年(2016年)より追加
	//			http://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html
		, [new Date(2007, 1-1, 1),new Date(9999,12-1,31), 4,29,"昭和の日"		]
		, [new Date(2007, 1-1, 1),new Date(9999,12-1,31), 5, 4,"みどりの日"		]
		, [new Date(2016, 1-1, 1),new Date(2019,12-1,31), 8,11,"山の日"			]
		, [new Date(2019, 2-1,17),new Date(2019,12-1,31), 5, 1,"天皇の即位の日"	]
		, [new Date(2019, 2-1,17),new Date(2019,12-1,31),10,22,"即位礼正殿の儀"	]
	//			https://elaws.e-gov.go.jp/search/elawsSearch/elaws_search/lsg0500/detail?lawId=430AC0000000099_20181214_000000000000000&openerCode=1
	//			平成三十年法律第九十九号
	//			天皇の即位の日及び即位礼正殿の儀の行われる日を休日とする法律
	//			天皇の即位の日及び即位礼正殿の儀の行われる日は、休日とする。
	//			http://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html
	//			国民の祝日に関する法律（昭和２３年法律第１７８号）の特例について
	//			平成32年（2020年）に限り、
	//				「海の日」は7月23日に、
	//				「体育の日」は7月24日に、
	//				「山の日」は8月10日に
	//			なります。
	//			平成三十二年東京オリンピック競技大会・東京パラリンピック競技大会
	//			特別措置法及び 平成三十一年ラグビーワールドカップ大会特別措置法の
	//			一部を改正する法律（平成30年法律第55号）が平成30年6月20日に公布され、
	//			2020年東京オリンピック・パラリンピック競技大会の円滑な準備及び
	//			運営に資するため、同法第一条により、「国民の祝日に関する法律」の
	//			特例が設けられました。（施行日：平成30年6月20日）
		, [new Date(2020, 1-1, 1),new Date(2020,12-1,31), 7,23,"海の日"			]	// 東京オリンピック対応
	//			http://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html
	//			「スポーツの日」について
	//			平成32年（2020年）以降、「体育の日」は「スポーツの日」になります。
	//			国民の祝日に関する法律の一部を改正する法律（平成30年法律第57号）が
	//			平成30年6月20日に公布され、国民の祝日である「体育の日」の名称が
	//			「スポーツの日」に改められました。（施行日：平成32年1月1日）
		, [new Date(2020, 1-1, 1),new Date(2020,12-1,31), 7,24,"スポーツの日"	]	// 東京オリンピック対応
		, [new Date(2020, 1-1, 1),new Date(2020,12-1,31), 8,10,"山の日"			]	// 東京オリンピック対応
		, [new Date(2021, 1-1, 1),new Date(9999,12-1,31), 8,11,"山の日"			]
	//			国民の祝日に関する法律（昭和２３年法律第１７８号）の一部改正について
	//			天皇の退位等に関する皇室典範特例法（平成29年法律第63号。以下「皇室典範特例法」という。）
	//			附則第10条により、国民の祝日に関する法律が一部改正されるため、皇室典範特例法の施行の日
	//			（平成31年4月30日）の翌日より、天皇誕生日が12月23日から2月23日になります。
		, [new Date(2019, 5-1, 1),new Date(9999,12-1,31), 2,23,"天皇誕生日"		]
	];
	//-------------------------------------------------------------------------
Calendar.CalcJP.holiday_2 = [	//Happy Monday System
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(2000, 1-1, 1),new Date(9999,12-1,31), 1,2,1,"成人の日"		]	//ハッピーマンデー制度適用
		, [new Date(2000, 1-1, 1),new Date(2019,12-1,31),10,2,1,"体育の日"		]	//ハッピーマンデー制度適用	// 東京オリンピック対応
		, [new Date(2003, 1-1, 1),new Date(2019,12-1,31), 7,3,1,"海の日"		]	//ハッピーマンデー制度適用	// 東京オリンピック対応
		, [new Date(2003, 1-1, 1),new Date(9999,12-1,31), 9,3,1,"敬老の日"		]	//ハッピーマンデー制度適用
		, [new Date(2021, 1-1, 1),new Date(9999,12-1,31),10,2,1,"スポーツの日"	]	//ハッピーマンデー制度適用
		, [new Date(2021, 1-1, 1),new Date(9999,12-1,31), 7,3,1,"海の日"		]	//ハッピーマンデー制度適用
	];
Calendar.CalcJP.holiday_3 = [
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1878, 6-1, 5),new Date(1948, 7-1,20),	"春分"				,	"春季皇霊祭"	]
		, [new Date(1878, 6-1, 5),new Date(1948, 7-1,20),	"秋分"				,	"秋季皇霊祭"	]
		, [new Date(1948, 7-1,21),new Date(9999,12-1,31),	"春分"				,	"春分の日"		]
		, [new Date(1948, 7-1,21),new Date(9999,12-1,31),	"秋分"				,	"秋分の日"		]
	];

Calendar.CalcJP.holiday_4 = [
			// 開始年月日		 ,終了年月日
		  [new Date(1973, 4-1,12),new Date(2006,12-1,31),"振替休日"	]
	];
Calendar.CalcJP.holiday_5 = [
			// 開始年月日		 ,終了年月日
		  [new Date(1985,12-1,27),new Date(9999,12-1,31),"国民の休日"	]
	];
Calendar.CalcJP.holiday_6 = [
			// 開始年月日		 ,終了年月日
		  [new Date(2007, 1-1, 1),new Date(9999,12-1,31),"振替休日"	]
	];
//-------------------------------------------------------------------------
// https://ja.wikipedia.org/wiki/%E4%BC%91%E6%97%A5
//	行政機関の休日に関する法律 
//	https://elaws.e-gov.go.jp/search/elawsSearch/elaws_search/lsg0500/detail?lawId=363AC0000000091
//  昭和六十三年法律第九十一号
//  第一条　次の各号に掲げる日は、行政機関の休日とし、行政機関の執務は、原則として行わないものとする。
//      一　日曜日及び土曜日
//      二　国民の祝日に関する法律（昭和二十三年法律第百七十八号）に規定する休日
//      三　十二月二十九日から翌年の一月三日までの日（前号に掲げる日を除く。）

Calendar.CalcJP.holiday_10 = [
		// 開始年月日			 ,終了年月日			,月,日,"祝日名"
		  [new Date(1988,12-1,13),new Date(3000,12-1,31),12,29,"行政機関の休日"				]
		, [new Date(1988,12-1,13),new Date(3000,12-1,31),12,30,"行政機関の休日"				]
		, [new Date(1988,12-1,13),new Date(3000,12-1,31),12,31,"行政機関の休日"				]
		, [new Date(1988,12-1,13),new Date(3000,12-1,31), 1, 2,"行政機関の休日(正月三が日)" ]
		, [new Date(1988,12-1,13),new Date(3000,12-1,31), 1, 3,"行政機関の休日(正月三が日)" ]
	];
// 裁判所の休日に関する法律 
// https://elaws.e-gov.go.jp/search/elawsSearch/elaws_search/lsg0500/detail?lawId=363AC0000000093
//  昭和六十三年法律第九十三号
//  次の各号に掲げる日は、裁判所の休日とし、裁判所の執務は、原則として行わないものとする。
//      一　日曜日及び土曜日
//      二　国民の祝日に関する法律 （昭和二十三年法律第百七十八号）に規定する休日
//      三　十二月二十九日から翌年の一月三日までの日（前号に掲げる日を除く。）
//
// 検察審査会の休日
// https://elaws.e-gov.go.jp/search/elawsSearch/elaws_search/lsg0500/detail?lawId=323AC0000000147
// 検察審査会法45条の2
// 第四十五条の二　検察審査会の休日については、裁判所の休日に関する法律（昭和六十三年法律第九十三号）第一条の規定を準用する。
//
// 銀行法施行令5条
// https://elaws.e-gov.go.jp/search/elawsSearch/elaws_search/lsg0500/detail?lawId=357CO0000000040&openerCode=1#124
//  銀行法第15条第1項、銀行法施行令第5条第1項
//     第五条　法第十五条第一項に規定する政令で定める日は、次に掲げる日とする。
//     一　国民の祝日に関する法律（昭和二十三年法律第百七十八号）に規定する休日
//     二　十二月三十一日から翌年の一月三日までの日（前号に掲げる日を除く。）
//     三　土曜日
//Calendar.CalcJP.holiday_10 = [
//		// 開始年月日			 ,終了年月日			,月,日,"祝日名"
//		  [new Date(1988,12-1,13),new Date(3000,12-1,31),12,31,"銀行の休日"				]
//		, [new Date(1988,12-1,13),new Date(3000,12-1,31), 1, 2,"銀行の休日(正月三が日)"	]
//		, [new Date(1988,12-1,13),new Date(3000,12-1,31), 1, 3,"銀行の休日(正月三が日)"	]
//	];

Calendar.CalcJP.seasonFest_1 = [
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1, 7,"七草の節句"		]	//人日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3, 3,"桃の節句・雛祭"	]	//上巳
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 5, 5,"菖蒲の節句"		]	//端午
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 7, 7,"七夕"			]	//七夕
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 9, 9,"菊の節句"		]	//重陽
	];
/* ======================================================================
	Calendar/CalcUS.js
   ====================================================================== */
Calendar.CalcUS = {
	//-------------------------------------------------------------------------
	//
	//	名称	アメリカの連邦休日(Federal Holiday)判定 (private)
	//	書式	__publicHolidayCheck (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			アメリカでは州ごとに祝日が定められています。
	//			連邦休日を採用する州もあれば一部の祝日だけ採用する州もあります。
	//			また独自の祝日を定めている州もあります。
	//			https://en.wikipedia.org/wiki/Federal_holidays_in_the_United_States
	//			https://en.wikipedia.org/wiki/Public_holidays_in_the_United_States
	//			https://jp.usembassy.gov/ja/in-tribute-george-h-w-bush-our-41st-president-ja/
	//			https://ja.wikipedia.org/wiki/%E6%9C%88%E6%9B%9C%E4%BC%91%E6%97%A5%E7%B5%B1%E4%B8%80%E6%B3%95
	//			https://ja.wikipedia.org/wiki/%E6%84%9F%E8%AC%9D%E7%A5%AD
	//			https://www.toishi.info/holidays/united_states_of_america_holidays_calendar.html
	//
	//-------------------------------------------------------------------------
	holidayCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcUS.holiday_1;
		Calendar.Calc.holiday_2 = Calendar.CalcUS.holiday_2;
		Calendar.Calc.holiday_3 = [];
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = [];
		Calendar.Calc.holiday_8 = Calendar.CalcUS.holiday_8;
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.holidayCheck(year, month, day);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	行事判定
	//	書式	seasonFestCheck (月<1-12>) (日<1-31>)
	//	機能	日付から、行事を判定します。
	//				行事の場合     : 行事名を返す
	//				行事以外の場合 : nullを返す
	//		http://cocos.town-web.net/holiday.html
	//		http://www.worldfolksong.com/calendar/usa-annual-events.html
	//
	//-------------------------------------------------------------------------
	seasonFestCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcUS.seasonFest_1;
		Calendar.Calc.holiday_2 = Calendar.CalcUS.seasonFest_2;
		Calendar.Calc.holiday_3 = Calendar.CalcUS.seasonFest_3;
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcUS.seasonFest_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= Calendar.CalcUS.seasonFest_11;
		return Calendar.Calc.seasonFestCheck(year, month, day);
	},
	className: "Calendar.CalcUS"
};

Calendar.CalcUS.holiday_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1, 1,"New Year's Day"						]	//ニューイヤーズ・デイ
		, [new Date(1970, 1-1, 1),new Date(1970,12-1,31), 2,22,"Washington's Birthday"				]	//ワシントン誕生日		（月曜休日統一法が適用された）
		, [new Date(1970, 1-1, 1),new Date(1970,12-1,31), 5,30,"Memorial Day"						]	//戦没将兵追悼記念日	（月曜休日統一法が適用された）
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 7, 4,"Independence Day"					]	//独立記念日
		, [new Date(1970, 1-1, 1),new Date(1970,12-1,31),10,12,"Columbus Day"						]	//コロンバス・デイ		（月曜休日統一法が適用された）
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),11,11,"Veterans Day"						]	//復員軍人の日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,25,"Christmas Day"						]	//クリスマス
		, [new Date(2004, 6-1,11),new Date(2004, 6-1,11), 6,11,"Ronald Reagan Memorial"				]	//国民追悼の日	ブッシュ大統領の大統領令
		, [new Date(2006,12-1,26),new Date(2006,12-1,26),12,26,"Gerald Ford Memorial"				]	//国民追悼の日	ブッシュ大統領の大統領令
		, [new Date(2018,12-1, 5),new Date(2018,12-1, 5),12, 5,"George H. W. Bush Memorial"			]	//国民追悼の日	トランプ大統領の大統領令
	];
Calendar.CalcUS.holiday_2 = [	//Floating Monday
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1,3,1,"Martin Luther King, Jr. Day"		]	//キング牧師デイ		1月の第3月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 2,3,1,"Washington's Birthday"				]	//ワシントン誕生日		2月の第3月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 5,0,1,"Memorial Day"						]	//戦没将兵追悼記念日	5月最終月曜
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 9,1,1,"Labor Day"							]	//レイバー・デイ		9月の第1月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31),10,2,1,"Columbus Day"						]	//コロンバス・デイ		10月の第2月曜日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),11,4,4,"Thanksgiving Day"					]	//感謝祭				11月の第4木曜日
	];
Calendar.CalcUS.holiday_8 = [
			// 開始年月日		 ,終了年月日
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"(observed)"							]
	];
Calendar.CalcUS.seasonFest_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 2,14,"Valentine's Day"					]	//聖バレンタインデー
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,17,"St. Patrick's Day"					]	//聖パトリックの祝日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 4, 1,"April Fools' Day"					]	//エイプリルフール
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,31,"Halloween"							]	//ハロウィン
	];
Calendar.CalcUS.seasonFest_2 = [	//Floating Monday
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,2,0,"DST start"							]	//サマータイム（夏時間）開始	3月の第2日曜日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),11,1,0,"DST end"							]	//サマータイム（夏時間）終了	11月の第1日曜日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),11,4,4,"Thanksgiving Day(no-display)"		]	//基準祝日(感謝祭) seasonFest_11 で参照
	];
Calendar.CalcUS.seasonFest_3 = [
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"春分"				,	"vernal"		]
		, [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"秋分"				,	"autumnal"		]
	];
Calendar.CalcUS.seasonFest_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"肥沃な火曜日"		,	"Mardi Gras"	]	//マルディグラ.謝肉祭の最終日、灰の水曜日の前日.英語では「告解火曜日」「懺悔の火曜日」「パンケーキ・デイ」を意味する「シュローブ・チューズデイ」[1]が相当する。 
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"灰の水曜日"		,	"Ash Wednesday"	]	//復活祭の46日前（四旬とは40日のことであるが、日曜日を除いて40日を数えるので46日前からとなる）の水曜日（灰の水曜日）から復活祭の前日（聖土曜日）までの期間のこと。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖木曜日"			,	"Holy Thursday"	]	//復活祭直前の木曜日.「洗足木曜日」（Maundy Thursday）とも呼ばれる。正教会では聖大木曜日と呼ばれる。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖金曜日"			,	"Good Friday"	]   //復活祭前の金曜日.
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖土曜日"			,	"Holy Saturday"	]	//復活祭前日の土曜日.正教会では聖大土曜日もしくは聖大スボタという。西方教会では、四旬節最後の日である。)Black Saturday  
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭"			,	"Easter"		]
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭月曜日"		,	"Easter Monday"	]
	];
Calendar.CalcUS.seasonFest_11 = [
			// 開始年月日			 ,終了年月日		,任意の祝日名		,	加算日	,	対象年の祝日	,	祝日名
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),"Thanksgiving Day(no-display)"	,	1		,	null			,	"Black Friday"	]	//ブラックフライデー(買い物)	11月の第4木曜日の翌日
		 	//	※対象年の祝日はプログラムで使用する動的に変わる
	];
/* ======================================================================
	Calendar/CalcEU.js
   ====================================================================== */
Calendar.CalcEU = {
	//-------------------------------------------------------------------------
	//
	//	名称	欧州の連邦休日(Federal Holiday)判定
	//	書式	__publicHolidayCheck (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			https://www.boj.or.jp/research/brp/ron_1998/data/ron9808b.pdf
	//			通統合後の欧州のペイメントシステムについて
	//			欧州では、1999年1月1日のeuro導入に伴い、EU域内におけるeuroのクロスボーダー決済システムである
	//			「TARGET1」が稼働開始する予定となっている。本稿で は、EMI（European Monetary Institute＜欧州通貨機構＞）、
	//			ECB（European Central Bank＜欧州中央銀行＞）およびEU加盟国中央銀行が中心となって計画し
	//			てきたTARGETシステムの概要を紹介する。また
	//			EUでは、99年1月の通貨統合に伴い、各国のRTGS3システムをリンクした TARGETが稼動開始する。
	//			TARGETは、ESCB（European System of Central Banks＜欧州中央銀行制度＞）による金融政策のインフラとなると
	//			ともに、euroのクロスボーダー決済サービスを提供する。TARGETの稼働時 間は、7:00～18:00の11時間であり、
	//			休日は、土日およびEU域内共通の休日 であるクリスマスと元日の2日となる。
	//			また、利用料金は、利用件数に応じ て1件当たり0.80～1.75 euroの間に設定することが決定されている。
	//
	//-------------------------------------------------------------------------
	holidayCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcEU.holiday_1;
		Calendar.Calc.holiday_2 = [];
		Calendar.Calc.holiday_3 = [];
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = [];
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = Calendar.CalcEU.holiday_9;
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.holidayCheck(year, month, day);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	行事判定
	//	書式	seasonFestCheck (月<1-12>) (日<1-31>)
	//	機能	日付から、行事を判定します。
	//				行事の場合     : 行事名を返す
	//				行事以外の場合 : nullを返す
	//		http://cocos.town-web.net/holiday.html
	//		http://www.worldfolksong.com/calendar/usa-annual-events.html
	//
	//-------------------------------------------------------------------------
	seasonFestCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcEU.seasonFest_1;
		Calendar.Calc.holiday_2 = Calendar.CalcEU.seasonFest_2;
		Calendar.Calc.holiday_3 = Calendar.CalcEU.seasonFest_3;
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcEU.seasonFest_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.seasonFestCheck(year, month, day);
	},
	className: "Calendar.CalcEU"
};

	//-------------------------------------------------------------------------
	//	名称	欧州 の休日
	//-------------------------------------------------------------------------
Calendar.CalcEU.holiday_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1, 1,"New Year's Day"						]	//ニューイヤーズ・デイ
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,25,"Christmas Day"						]	//クリスマス
	];
Calendar.CalcEU.holiday_9 = [
			// 開始年月日		 ,終了年月日
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31)	,	"(observed)"						]
	];
Calendar.CalcEU.seasonFest_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 2,14,"Valentine's Day"					]	//聖バレンタインデー
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,17,"St. Patrick's Day"					]	//聖パトリックの祝日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 4, 1,"April Fools' Day"					]	//エイプリルフール
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,31,"Halloween"							]	//ハロウィン
	];
Calendar.CalcEU.seasonFest_2 = [	//Floating Monday
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
	];
Calendar.CalcEU.seasonFest_3 = [
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"春分"				,	"vernal"		]
		, [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"秋分"				,	"autumnal"		]
	];
Calendar.CalcEU.seasonFest_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"肥沃な火曜日"		,	"Mardi Gras"	]	//マルディグラ.謝肉祭の最終日、灰の水曜日の前日.英語では「告解火曜日」「懺悔の火曜日」「パンケーキ・デイ」を意味する「シュローブ・チューズデイ」[1]が相当する。 
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"灰の水曜日"		,	"Ash Wednesday"	]	//復活祭の46日前（四旬とは40日のことであるが、日曜日を除いて40日を数えるので46日前からとなる）の水曜日（灰の水曜日）から復活祭の前日（聖土曜日）までの期間のこと。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖木曜日"			,	"Holy Thursday"	]	//復活祭直前の木曜日.「洗足木曜日」（Maundy Thursday）とも呼ばれる。正教会では聖大木曜日と呼ばれる。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖金曜日"			,	"Good Friday"	]   //復活祭前の金曜日.
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖土曜日"			,	"Holy Saturday"	]	//復活祭前日の土曜日.正教会では聖大土曜日もしくは聖大スボタという。西方教会では、四旬節最後の日である。)Black Saturday  
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭"			,	"Easter"		]
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭月曜日"		,	"Easter Monday"	]
	];
/* ======================================================================
	Calendar/CalcGB_ENG.js
   ====================================================================== */
Calendar.CalcGB_ENG = {
	//-------------------------------------------------------------------------
	//
	//	名称	イギリスの休日(Public Holiday, Bank holiday)判定
	//	書式	__publicHolidayCheck (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			イギリスではイギリスは、イングランド・ウェールズ・スコットランド
	//			・北アイルランドという４つの連合王国から成り立っているため、
	//			イギリス統一の祝日もあれば、地域によって祝日が異なる日もあったりします。
	//			https://www.jetro.go.jp/world/europe/uk/holiday.html
	//			https://ja.wikipedia.org/wiki/Category:%E3%82%A4%E3%82%AE%E3%83%AA%E3%82%B9%E3%81%AE%E7%A5%9D%E6%97%A5
	//			https://ja.wikipedia.org/wiki/Category:%E3%82%B9%E3%82%B3%E3%83%83%E3%83%88%E3%83%A9%E3%83%B3%E3%83%89%E3%81%AE%E7%A5%9D%E6%97%A5
	//			https://ja.wikipedia.org/wiki/%E3%82%A4%E3%82%AE%E3%83%AA%E3%82%B9#%E7%A5%9D%E7%A5%AD%E6%97%A5
	//
	//-------------------------------------------------------------------------
	holidayCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcGB_ENG.holiday_1;
		Calendar.Calc.holiday_2 = Calendar.CalcGB_ENG.holiday_2;
		Calendar.Calc.holiday_3 = [];
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcGB_ENG.holiday_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = Calendar.CalcGB_ENG.holiday_9;
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.holidayCheck(year, month, day);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	行事判定
	//	書式	seasonFestCheck (月<1-12>) (日<1-31>)
	//	機能	日付から、行事を判定します。
	//				行事の場合     : 行事名を返す
	//				行事以外の場合 : nullを返す
	//		http://cocos.town-web.net/holiday.html
	//		http://www.worldfolksong.com/calendar/usa-annual-events.html
	//
	//-------------------------------------------------------------------------
	seasonFestCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcGB_ENG.seasonFest_1;
		Calendar.Calc.holiday_2 = Calendar.CalcGB_ENG.seasonFest_2;
		Calendar.Calc.holiday_3 = Calendar.CalcGB_ENG.seasonFest_3;
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcGB_ENG.seasonFest_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.seasonFestCheck(year, month, day);
	},
	className: "Calendar.CalcGB_ENG"
};

	//-------------------------------------------------------------------------
	//	名称	イギリス イングランド の休日
	//-------------------------------------------------------------------------
Calendar.CalcGB_ENG.holiday_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1, 1,"New Year's Day"						]	//ニューイヤーズ・デイ
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,25,"Christmas Day"						]	//クリスマス
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,26,"Boxing Day"							]	//ボクシング・デー (※クリスマスプレゼントの箱（box）を開ける日)
	];
Calendar.CalcGB_ENG.holiday_2 = [	//Floating Monday
		//https://en.wikipedia.org/wiki/Bank_holiday#Banking_and_Financial_Dealings_Act_1971
		//Bank Holiday（バンクホリデー）というお休みは、1871 年に制定された Bank Holidays Act （銀行休日法）という、イングランド銀行の休業についての法律に由来
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 5,1,1,"Early May Bank Holiday"			]	//五月祭			5月第1月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 5,0,1,"Spring Bank Holiday"				]	//五月祭終り		5月最終月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 8,0,1,"Summer Bank Holiday"				]	//夏季銀行休業日	8月最終月曜日	スコットランドを除く
	];
Calendar.CalcGB_ENG.holiday_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖金曜日"			,	"Good Friday"	]
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭月曜日"		,	"Easter Monday"	]
	];
Calendar.CalcGB_ENG.holiday_9 = [
			// 開始年月日		 ,終了年月日
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31)	,	"(observed)"						]
	];
Calendar.CalcGB_ENG.seasonFest_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 2,14,"Valentine's Day"					]	//聖バレンタインデー
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,17,"St. Patrick's Day"					]	//聖パトリックの祝日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 4, 1,"April Fools' Day"					]	//エイプリルフール
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,31,"Halloween"							]	//ハロウィン
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),11, 5,"Guy Fawkes Night"					]	//ガイ・フォークス・ナイト
	];
Calendar.CalcGB_ENG.seasonFest_2 = [	//Floating Monday
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,0,0,"DST start"							]	//サマータイム（夏時間）開始	3月の最終日曜日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,0,0,"DST end"							]	//サマータイム（夏時間）終了	10月最終日曜日
	];
Calendar.CalcGB_ENG.seasonFest_3 = [
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"春分"				,	"vernal"		]
		, [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"秋分"				,	"autumnal"		]
	];
Calendar.CalcGB_ENG.seasonFest_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"肥沃な火曜日"		,	"Mardi Gras"	]	//マルディグラ.謝肉祭の最終日、灰の水曜日の前日.英語では「告解火曜日」「懺悔の火曜日」「パンケーキ・デイ」を意味する「シュローブ・チューズデイ」[1]が相当する。 
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"灰の水曜日"		,	"Ash Wednesday"	]	//復活祭の46日前（四旬とは40日のことであるが、日曜日を除いて40日を数えるので46日前からとなる）の水曜日（灰の水曜日）から復活祭の前日（聖土曜日）までの期間のこと。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖木曜日"			,	"Holy Thursday"	]	//復活祭直前の木曜日.「洗足木曜日」（Maundy Thursday）とも呼ばれる。正教会では聖大木曜日と呼ばれる。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖土曜日"			,	"Holy Saturday"	]	//復活祭前日の土曜日.正教会では聖大土曜日もしくは聖大スボタという。西方教会では、四旬節最後の日である。)Black Saturday  
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭"			,	"Easter"		]
	];
/* ======================================================================
	Calendar/CalcGB_NIR.js
   ====================================================================== */
Calendar.CalcGB_NIR = {
	//-------------------------------------------------------------------------
	//
	//	名称	イギリスの休日(Public Holiday, Bank holiday)判定
	//	書式	__publicHolidayCheck (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			イギリスではイギリスは、イングランド・ウェールズ・スコットランド
	//			・北アイルランドという４つの連合王国から成り立っているため、
	//			イギリス統一の祝日もあれば、地域によって祝日が異なる日もあったりします。
	//			https://www.jetro.go.jp/world/europe/uk/holiday.html
	//			https://ja.wikipedia.org/wiki/Category:%E3%82%A4%E3%82%AE%E3%83%AA%E3%82%B9%E3%81%AE%E7%A5%9D%E6%97%A5
	//			https://ja.wikipedia.org/wiki/Category:%E3%82%B9%E3%82%B3%E3%83%83%E3%83%88%E3%83%A9%E3%83%B3%E3%83%89%E3%81%AE%E7%A5%9D%E6%97%A5
	//			https://ja.wikipedia.org/wiki/%E3%82%A4%E3%82%AE%E3%83%AA%E3%82%B9#%E7%A5%9D%E7%A5%AD%E6%97%A5
	//
	//-------------------------------------------------------------------------
	holidayCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcGB_NIR.holiday_1;
		Calendar.Calc.holiday_2 = Calendar.CalcGB_NIR.holiday_2;
		Calendar.Calc.holiday_3 = [];
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcGB_NIR.holiday_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = Calendar.CalcGB_NIR.holiday_9;
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.holidayCheck(year, month, day);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	行事判定
	//	書式	seasonFestCheck (月<1-12>) (日<1-31>)
	//	機能	日付から、行事を判定します。
	//				行事の場合     : 行事名を返す
	//				行事以外の場合 : nullを返す
	//		http://cocos.town-web.net/holiday.html
	//		http://www.worldfolksong.com/calendar/usa-annual-events.html
	//
	//-------------------------------------------------------------------------
	seasonFestCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcGB_NIR.seasonFest_1;
		Calendar.Calc.holiday_2 = Calendar.CalcGB_NIR.seasonFest_2;
		Calendar.Calc.holiday_3 = Calendar.CalcGB_NIR.seasonFest_3;
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcGB_NIR.seasonFest_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.seasonFestCheck(year, month, day);
	},
	className: "Calendar.CalcGB_NIR"
};

	//-------------------------------------------------------------------------
	//	名称	イギリス 北アイルランド の休日
	//-------------------------------------------------------------------------
Calendar.CalcGB_NIR.holiday_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1, 1,"New Year's Day"						]	//ニューイヤーズ・デイ
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,17,"St. Patrick's Day"					]	//聖パトリックの日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 7,12,"Battle of the Boyne"				]	//ボイン川の戦い記念日 (オレンジ党勝利記念日  Orangemen's Day)
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,25,"Christmas Day"						]	//クリスマス
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,26,"Boxing Day"							]	//ボクシング・デー (※クリスマスプレゼントの箱（box）を開ける日)
	];
Calendar.CalcGB_NIR.holiday_2 = [	//Floating Monday
		//https://en.wikipedia.org/wiki/Bank_holiday#Banking_and_Financial_Dealings_Act_1971
		//Bank Holiday（バンクホリデー）というお休みは、1871 年に制定された Bank Holidays Act （銀行休日法）という、イングランド銀行の休業についての法律に由来
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 5,1,1,"Early May Bank Holiday"			]	//五月祭			5月第1月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 5,0,1,"Spring Bank Holiday"				]	//五月祭終り		5月最終月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 8,0,1,"Summer Bank Holiday"				]	//夏季銀行休業日	8月最終月曜日	スコットランドを除く
	];
Calendar.CalcGB_NIR.holiday_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖金曜日"			,	"Good Friday"	]
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭月曜日"		,	"Easter Monday"	]
	];
Calendar.CalcGB_NIR.holiday_9 = [
			// 開始年月日		 ,終了年月日
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31)	,	"(observed)"						]
	];
Calendar.CalcGB_NIR.seasonFest_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 2,14,"Valentine's Day"					]	//聖バレンタインデー
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,17,"St. Patrick's Day"					]	//聖パトリックの祝日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 4, 1,"April Fools' Day"					]	//エイプリルフール
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,31,"Halloween"							]	//ハロウィン
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),11, 5,"Guy Fawkes Night"					]	//ガイ・フォークス・ナイト
	];
Calendar.CalcGB_NIR.seasonFest_2 = [	//Floating Monday
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,0,0,"DST start"							]	//サマータイム（夏時間）開始	3月の最終日曜日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,0,0,"DST end"							]	//サマータイム（夏時間）終了	10月最終日曜日
	];
Calendar.CalcGB_NIR.seasonFest_3 = [
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"春分"				,	"vernal"		]
		, [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"秋分"				,	"autumnal"		]
	];
Calendar.CalcGB_NIR.seasonFest_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"肥沃な火曜日"		,	"Mardi Gras"	]	//マルディグラ.謝肉祭の最終日、灰の水曜日の前日.英語では「告解火曜日」「懺悔の火曜日」「パンケーキ・デイ」を意味する「シュローブ・チューズデイ」[1]が相当する。 
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"灰の水曜日"		,	"Ash Wednesday"	]	//復活祭の46日前（四旬とは40日のことであるが、日曜日を除いて40日を数えるので46日前からとなる）の水曜日（灰の水曜日）から復活祭の前日（聖土曜日）までの期間のこと。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖木曜日"			,	"Holy Thursday"	]	//復活祭直前の木曜日.「洗足木曜日」（Maundy Thursday）とも呼ばれる。正教会では聖大木曜日と呼ばれる。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖土曜日"			,	"Holy Saturday"	]	//復活祭前日の土曜日.正教会では聖大土曜日もしくは聖大スボタという。西方教会では、四旬節最後の日である。)Black Saturday  
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭"			,	"Easter"		]
	];
/* ======================================================================
	Calendar/CalcGB_SCT.js
   ====================================================================== */
Calendar.CalcGB_SCT = {
	//-------------------------------------------------------------------------
	//
	//	名称	イギリスの休日(Public Holiday, Bank holiday)判定
	//	書式	__publicHolidayCheck (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			イギリスではイギリスは、イングランド・ウェールズ・スコットランド
	//			・北アイルランドという４つの連合王国から成り立っているため、
	//			イギリス統一の祝日もあれば、地域によって祝日が異なる日もあったりします。
	//			https://www.jetro.go.jp/world/europe/uk/holiday.html
	//			https://ja.wikipedia.org/wiki/Category:%E3%82%A4%E3%82%AE%E3%83%AA%E3%82%B9%E3%81%AE%E7%A5%9D%E6%97%A5
	//			https://ja.wikipedia.org/wiki/Category:%E3%82%B9%E3%82%B3%E3%83%83%E3%83%88%E3%83%A9%E3%83%B3%E3%83%89%E3%81%AE%E7%A5%9D%E6%97%A5
	//			https://ja.wikipedia.org/wiki/%E3%82%A4%E3%82%AE%E3%83%AA%E3%82%B9#%E7%A5%9D%E7%A5%AD%E6%97%A5
	//
	//-------------------------------------------------------------------------
	holidayCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcGB_SCT.holiday_1;
		Calendar.Calc.holiday_2 = Calendar.CalcGB_SCT.holiday_2;
		Calendar.Calc.holiday_3 = [];
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcGB_SCT.holiday_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = Calendar.CalcGB_SCT.holiday_9;
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.holidayCheck(year, month, day);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	行事判定
	//	書式	seasonFestCheck (月<1-12>) (日<1-31>)
	//	機能	日付から、行事を判定します。
	//				行事の場合     : 行事名を返す
	//				行事以外の場合 : nullを返す
	//
	//-------------------------------------------------------------------------
	seasonFestCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcGB_SCT.seasonFest_1;
		Calendar.Calc.holiday_2 = Calendar.CalcGB_SCT.seasonFest_2;
		Calendar.Calc.holiday_3 = Calendar.CalcGB_SCT.seasonFest_3;
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcGB_SCT.seasonFest_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.seasonFestCheck(year, month, day);
	},
	className: "Calendar.CalcGB_SCT"
};

	//-------------------------------------------------------------------------
	//	名称	イギリス スコットランド の休日
	//-------------------------------------------------------------------------
Calendar.CalcGB_SCT.holiday_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1, 1,"New Year's Day"						]	//ニューイヤーズ・デイ
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1, 2,"2nd January"						]	//元日翌日
		, [new Date(2006, 1-1, 1),new Date(9999,12-1,31),11,30,"St Andrew's Day"					]	//セント・アンドリューズ・デー
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,25,"Christmas Day"						]	//クリスマス
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,26,"Boxing Day"							]	//ボクシング・デー (※クリスマスプレゼントの箱（box）を開ける日)
	];
Calendar.CalcGB_SCT.holiday_2 = [	//Floating Monday
		//https://en.wikipedia.org/wiki/Bank_holiday#Banking_and_Financial_Dealings_Act_1971
		//Bank Holiday（バンクホリデー）というお休みは、1871 年に制定された Bank Holidays Act （銀行休日法）という、イングランド銀行の休業についての法律に由来
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 5,1,1,"Early May Bank Holiday"			]	//五月祭			5月第1月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 5,0,1,"Spring Bank Holiday"				]	//五月祭終り		5月最終月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 8,1,1,"Summer Bank Holiday"				]	//夏季銀行休業日	8月最終月曜日	スコットランドを除く
	];
Calendar.CalcGB_SCT.holiday_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖金曜日"			,	"Good Friday"	]
	];
Calendar.CalcGB_SCT.holiday_9 = [
			// 開始年月日		 ,終了年月日
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31)	,	"(observed)"						]
	];
Calendar.CalcGB_SCT.seasonFest_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 2,14,"Valentine's Day"					]	//聖バレンタインデー
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,17,"St. Patrick's Day"					]	//聖パトリックの祝日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 4, 1,"April Fools' Day"					]	//エイプリルフール
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,31,"Halloween"							]	//ハロウィン
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),11, 5,"Guy Fawkes Night"					]	//ガイ・フォークス・ナイト
	];
Calendar.CalcGB_SCT.seasonFest_2 = [	//Floating Monday
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,0,0,"DST start"							]	//サマータイム（夏時間）開始	3月の最終日曜日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,0,0,"DST end"							]	//サマータイム（夏時間）終了	10月最終日曜日
	];
Calendar.CalcGB_SCT.seasonFest_3 = [
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"春分"				,	"vernal"		]
		, [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"秋分"				,	"autumnal"		]
	];
Calendar.CalcGB_SCT.seasonFest_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"肥沃な火曜日"		,	"Mardi Gras"	]	//マルディグラ.謝肉祭の最終日、灰の水曜日の前日.英語では「告解火曜日」「懺悔の火曜日」「パンケーキ・デイ」を意味する「シュローブ・チューズデイ」[1]が相当する。 
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"灰の水曜日"		,	"Ash Wednesday"	]	//復活祭の46日前（四旬とは40日のことであるが、日曜日を除いて40日を数えるので46日前からとなる）の水曜日（灰の水曜日）から復活祭の前日（聖土曜日）までの期間のこと。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖木曜日"			,	"Holy Thursday"	]	//復活祭直前の木曜日.「洗足木曜日」（Maundy Thursday）とも呼ばれる。正教会では聖大木曜日と呼ばれる。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖土曜日"			,	"Holy Saturday"	]	//復活祭前日の土曜日.正教会では聖大土曜日もしくは聖大スボタという。西方教会では、四旬節最後の日である。)Black Saturday  
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭"			,	"Easter"		]
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭月曜日"		,	"Easter Monday"	]
	];
/* ======================================================================
	Calendar/CalcGB_WLS.js
   ====================================================================== */
Calendar.CalcGB_WLS = {
	//-------------------------------------------------------------------------
	//
	//	名称	イギリスの休日(Public Holiday, Bank holiday)判定
	//	書式	__publicHolidayCheck (西暦年) (月<1-12>) (日<1-31>)
	//	機能	日付から、祝日を判定します。
	//				祝日の場合     : 祝日名を返す
	//				祝日以外の場合 : ブランクを返す
	//			イギリスではイギリスは、イングランド・ウェールズ・スコットランド
	//			・北アイルランドという４つの連合王国から成り立っているため、
	//			イギリス統一の祝日もあれば、地域によって祝日が異なる日もあったりします。
	//			https://www.jetro.go.jp/world/europe/uk/holiday.html
	//			https://ja.wikipedia.org/wiki/Category:%E3%82%A4%E3%82%AE%E3%83%AA%E3%82%B9%E3%81%AE%E7%A5%9D%E6%97%A5
	//			https://ja.wikipedia.org/wiki/Category:%E3%82%B9%E3%82%B3%E3%83%83%E3%83%88%E3%83%A9%E3%83%B3%E3%83%89%E3%81%AE%E7%A5%9D%E6%97%A5
	//			https://ja.wikipedia.org/wiki/%E3%82%A4%E3%82%AE%E3%83%AA%E3%82%B9#%E7%A5%9D%E7%A5%AD%E6%97%A5
	//
	//-------------------------------------------------------------------------
	holidayCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcGB_WLS.holiday_1;
		Calendar.Calc.holiday_2 = Calendar.CalcGB_WLS.holiday_2;
		Calendar.Calc.holiday_3 = [];
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcGB_WLS.holiday_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = Calendar.CalcGB_WLS.holiday_9;
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.holidayCheck(year, month, day);
	},
	//-------------------------------------------------------------------------
	//
	//	名称	行事判定
	//	書式	seasonFestCheck (月<1-12>) (日<1-31>)
	//	機能	日付から、行事を判定します。
	//				行事の場合     : 行事名を返す
	//				行事以外の場合 : nullを返す
	//		http://cocos.town-web.net/holiday.html
	//		http://www.worldfolksong.com/calendar/usa-annual-events.html
	//
	//-------------------------------------------------------------------------
	seasonFestCheck : function (year, month, day) {
		Calendar.Calc.holiday_1 = Calendar.CalcGB_WLS.seasonFest_1;
		Calendar.Calc.holiday_2 = Calendar.CalcGB_WLS.seasonFest_2;
		Calendar.Calc.holiday_3 = Calendar.CalcGB_WLS.seasonFest_3;
		Calendar.Calc.holiday_4 = [];
		Calendar.Calc.holiday_5 = [];
		Calendar.Calc.holiday_6 = [];
		Calendar.Calc.holiday_7 = Calendar.CalcGB_WLS.seasonFest_7;
		Calendar.Calc.holiday_8 = [];
		Calendar.Calc.holiday_9 = [];
		Calendar.Calc.holiday_10= [];
		Calendar.Calc.holiday_11= [];
		return Calendar.Calc.seasonFestCheck(year, month, day);
	},
	className: "Calendar.CalcGB_WLS"
};

	//-------------------------------------------------------------------------
	//	名称	イギリス ウェールズ の休日
	//-------------------------------------------------------------------------
Calendar.CalcGB_WLS.holiday_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 1, 1,"New Year's Day"						]	//ニューイヤーズ・デイ
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,25,"Christmas Day"						]	//クリスマス
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),12,26,"Boxing Day"							]	//ボクシング・デー (※クリスマスプレゼントの箱（box）を開ける日)
	];
Calendar.CalcGB_WLS.holiday_2 = [	//Floating Monday
		//https://en.wikipedia.org/wiki/Bank_holiday#Banking_and_Financial_Dealings_Act_1971
		//Bank Holiday（バンクホリデー）というお休みは、1871 年に制定された Bank Holidays Act （銀行休日法）という、イングランド銀行の休業についての法律に由来
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 5,1,1,"Early May Bank Holiday"			]	//五月祭			5月第1月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 5,0,1,"Spring Bank Holiday"				]	//五月祭終り		5月最終月曜日
		, [new Date(1971, 1-1, 1),new Date(9999,12-1,31), 8,0,1,"Summer Bank Holiday"				]	//夏季銀行休業日	8月最終月曜日	スコットランドを除く
	];
Calendar.CalcGB_WLS.holiday_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖金曜日"			,	"Good Friday"	]
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭月曜日"		,	"Easter Monday"	]
	];
Calendar.CalcGB_ENG.holiday_9 = [
			// 開始年月日		 ,終了年月日
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31)	,	"(observed)"						]
	];
Calendar.CalcGB_WLS.seasonFest_1 = [	//Fixed
	// 開始年月日			 ,終了年月日			,月,日,"祝日名"
	//			http://note.chiebukuro.yahoo.co.jp/detail/n31302
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 2,14,"Valentine's Day"					]	//聖バレンタインデー
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,17,"St. Patrick's Day"					]	//聖パトリックの祝日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 4, 1,"April Fools' Day"					]	//エイプリルフール
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,31,"Halloween"							]	//ハロウィン
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),11, 5,"Guy Fawkes Night"					]	//ガイ・フォークス・ナイト
	];
Calendar.CalcGB_WLS.seasonFest_2 = [	//Floating Monday
					// 最終△曜日は 0,-1,.. を設定
		// 開始年月日			 ,終了年月日			,月,週,曜日,"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31), 3,0,0,"DST start"							]	//サマータイム（夏時間）開始	3月の最終日曜日
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),10,0,0,"DST end"							]	//サマータイム（夏時間）終了	10月最終日曜日
	];
Calendar.CalcGB_WLS.seasonFest_3 = [
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"春分"				,	"vernal"		]
		, [new Date(1970, 7-1,21),new Date(9999,12-1,31),	"秋分"				,	"autumnal"		]
	];
Calendar.CalcGB_WLS.seasonFest_7 = [	//Easter
		//	開始年月日			 ,	終了年月日			,	"祝日判断名"(固定)	,	"祝日名"
		  [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"肥沃な火曜日"		,	"Mardi Gras"	]	//マルディグラ.謝肉祭の最終日、灰の水曜日の前日.英語では「告解火曜日」「懺悔の火曜日」「パンケーキ・デイ」を意味する「シュローブ・チューズデイ」[1]が相当する。 
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"灰の水曜日"		,	"Ash Wednesday"	]	//復活祭の46日前（四旬とは40日のことであるが、日曜日を除いて40日を数えるので46日前からとなる）の水曜日（灰の水曜日）から復活祭の前日（聖土曜日）までの期間のこと。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖木曜日"			,	"Holy Thursday"	]	//復活祭直前の木曜日.「洗足木曜日」（Maundy Thursday）とも呼ばれる。正教会では聖大木曜日と呼ばれる。
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"聖土曜日"			,	"Holy Saturday"	]	//復活祭前日の土曜日.正教会では聖大土曜日もしくは聖大スボタという。西方教会では、四旬節最後の日である。)Black Saturday  
		, [new Date(1970, 1-1, 1),new Date(9999,12-1,31),	"復活祭"			,	"Easter"		]
	];
/* ======================================================================
	Calendar/HtmlDay.js
   ====================================================================== */
Calendar.HtmlDay = Calendar.Class({
	eventday : null,
	number_flg : false,
	moon_flg : false,
	holiday_flg : false,
	seasonFest_flg : false,
	event_flg : false,
	countryCode : null,

	//-------------------------------------------------------------------------
	//
	//	名称	月--->月名
	//	書式	initialize (eventday, number_flg, moon_flg, holiday_flg, seasonFest_flg, event_flg )
	//				eventday		:	[option] 「イベント」情報。
	//				option			:	[option]  次の情報をカレンダーBOXに表示する場合に指定します。
	//												{ number:true, moonImage:false, holiday:false
	//													, seasonFest:false, event:true }
	//				option.number		:	[option] 「日付」      をカレンダーBOXに表示する場合に指定します。(default:true)
	//				option.moonImage	:	[option] 「月」        をカレンダーBOXに描画する場合に指定します。(default:false)
	//				option.holiday		:	[option] 「国民の祝日」をカレンダーBOXに表示する場合に指定します。(default:false)
	//				option.seasonFest	:	[option] 「行事」      をカレンダーBOXに表示する場合に指定します。(default:false)(節句・二十四節気)
	//				option.event		:	[option] 「イベント」  をカレンダーBOXに表示する場合に指定します。(default:true)
	//	機能	月から、月名を取得します。
	//	var	eventday = [
	//		// 開始年月日			 				,終了年月日								,"イベント名"  ,"関連URL"
	//		  [Calendar.Julian.julianday(2014, 5, 1),Calendar.Julian.julianday(2014,10,31),"記念日-1","http://www.intl-anniv.org/"	]
	//		, [Calendar.Julian.julianday(2015, 1,12),Calendar.Julian.julianday(2015, 1,12),"記念日-2","http://www.intl-anniv.org/"	]
	//		, [Calendar.Julian.julianday(2015, 2,11),Calendar.Julian.julianday(2015, 2,11),"記念日-3","http://www.intl-anniv.org/"	]
	//	];
	//
	//-------------------------------------------------------------------------
	initialize: function(eventday, option ) {

		this.eventday		= eventday;
		this.number_flg		= ( option && option.hasOwnProperty("number")		) ? option.number		: true;
		this.moon_flg		= ( option && option.hasOwnProperty("moonImage")	) ? option.moonImage	: false;
		this.holiday_flg	= ( option && option.hasOwnProperty("holiday")		) ? option.holiday		: false;
		this.seasonFest_flg	= ( option && option.hasOwnProperty("seasonFest")	) ? option.seasonFest	: false;
		this.event_flg		= ( option && option.hasOwnProperty("event")		) ? option.event		: true;
		this.countryCode	= ( option && option.hasOwnProperty("countryCode")	) ? option.countryCode	: 'JP';
	},
	//-------------------------------------------------------------------------
	//
	//	名称	イベント日判定
	//	書式	__eventCheck (西暦年) (月<1-12>) (日<1-31>) iterator
	//					調べたい(年)(月)(日)を指定します。
	//					iterator	:	複数同日にイベントがある場合、
	//									iterator を 0～ 指定し、何度もCallする
	//									ことで複数のイベントを取得できます。
	//									for(itr=0,name="";name;itr++) {
	//										name = __eventCheck(,,,itr);
	//									}
	//	機能	(年)(月)(日)から、イベントを判定します。
	//				イベントの場合     : イベント名を返す
	//				イベント以外の場合 : nullを返す
	//
	//-------------------------------------------------------------------------
	__eventCheck : function (year, month, day, iterator) {
		//イベント情報がない場合は終了
		if ( ! this.eventday )	return null;
		if( !iterator ) iterator = 0;
		if(day < 1 || Calendar.Julian.dayMonth(year, month) < day) {
		//日付が不正
			return null;
		}
		var	p_julianday = Calendar.Julian.julianday(year, month, day);

		var cnt=-1;
		for(var yy=0;yy<this.eventday.length;yy++){
			if(this.eventday[yy][1]) {
			//	開始日 - 終了日(つまり日の範囲) が設定されている場合
				if(	p_julianday < this.eventday[yy][0] ||
					this.eventday[yy][1] < p_julianday ) {
				//対象日ではない
					continue;
				}
			} else {
			//	開始日だけ(つまり特定の１日(開始日=終了日))が設定されている場合
				if(	p_julianday != this.eventday[yy][0]) {
				//対象日ではない
					continue;
				}
			}
			cnt++;
			if(cnt != iterator) {
			//対象日ではない
				continue;
			}
			//イベント情報を返す
			return this.eventday[yy];
		}
		return null;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	日めくりカレンダー(１日)table作成
	//	書式	calendar_table (西暦年) (月<1-12>) (日<1-31>)
	//	機能	西暦年,月,日から、その日のカレンダーを作成します。
	//
	//	+--<div class=calendar-day [calendar-Holy] [calendar-Sun calendar-Sat]>--+
	//	|                                                                        |
	//	|            +--<div class=calendar-date>------------------+             |
	//	|            | 99                                          |             |
	//	|            +---------------------------------------------+             |
	//	|            +--<div class=calendar-moon>------------------+             |
	//	|            |  +--<canvas class=calendar-moon-canvas>--+  |             |
	//	|            |  |                _..._                  |  |             |
	//	|            |  |              .'   `::.                |  |             |
	//	|            |  |             :       :::               |  |             |
	//	|            |  |             :       :::               |  |             |
	//	|            |  |             `.     .::'               |  |             |
	//	|            |  |               `-..:''                 |  |             |
	//	|            |  +---------------------------------------+  |             |
	//	|            +---------------------------------------------+             |
	//	|            +--<div class=calendar-holiday>---------------+             |
	//	|            | holiday string - 1                          |             |
	//	|            | holiday string - 2                          |             |
	//	|            +---------------------------------------------+             |
	//	|            +--<div class=calendar-event>-----------------+             |
	//	|            | event string - 1                            |             |
	//	|            | event string - 2                            |             |
	//	|            +---------------------------------------------+             |
	//	|                                                                        |
	//	+------------------------------------------------------------------------+
	//
	//-------------------------------------------------------------------------
	day_table : function(year, month, day) {

		// 日付の妥当性チェック
		var	julianday = Calendar.Julian.julianday(year, month, day);
		var	caldat = Calendar.Julian.caldat(julianday);
		if (  year != caldat.year  ||
			 month != caldat.month ||
			   day != caldat.day  )	{
		//全て省略されている場合、現在時刻を使う
			var	today = new Date();
			  year =  today.getFullYear();
			 month =  today.getMonth()+1;
			   day =  today.getDate();
		}

		var	top_element = document.createElement('div');
		top_element.setAttribute('class', "calendar-day");
		//	日の曜日を算出
		var	weekday = Calendar.Julian.weekday(year, month, day);
		if(weekday==0) {		//日曜日
			top_element.setAttribute('class'
				, top_element.getAttribute('class')+" "+"calendar-Sun");
		}else if(weekday==6) {	//土曜日
			top_element.setAttribute('class'
				, top_element.getAttribute('class')+" "+"calendar-Sat");
		}

		//-----------------
		//	□ 日付け
		//-----------------
		if(this.number_flg) {
			var	div = document.createElement('div');
			top_element.appendChild(div);
			div.appendChild(document.createTextNode(day));
			div.setAttribute( 'class', "calendar-date" );
			top_element.setAttribute('title', year+"-"+month+"-"+day);
		}

		//-----------------
		//	□ 月イメージ
		//-----------------
		if(this.moon_flg) {
			var	canvas = document.createElement('canvas');
				canvas.setAttribute('width', '200px');
				canvas.setAttribute('height', '200px');
				Calendar.Physics.drawMoon(Calendar.Physics.moonPhase(year, month, day) - 1, canvas);
				canvas.setAttribute('class', "calendar-moon-canvas");
			var	div = document.createElement('div');
				top_element.appendChild(div);
				div.appendChild(canvas);
				div.setAttribute( 'class', "calendar-moon" );
		}

		//-----------------
		//	□ 何の日
		//-----------------
		var	holiday		= null;
		var	caption_holiday = [];
		//祝日 取得
		// 祝日の表示指定が無い場合でも、祝日を算出する。
		// 祝日名により休日の判断し、カレンダー日付に（赤にするためなどの）属性を付与する。
		{
			if(this.countryCode == 'US') {
				holiday		= Calendar.CalcUS.holidayCheck(year, month, day);
			}else
			if(this.countryCode == 'EU') {
				holiday		= Calendar.CalcEU.holidayCheck(year, month, day);
			}else
			if(this.countryCode == 'GB-ENG' || this.countryCode == 'GB') {
				holiday		= Calendar.CalcGB_ENG.holidayCheck(year, month, day);
			}else
			if(this.countryCode == 'GB-NIR') {
				holiday		= Calendar.CalcGB_NIR.holidayCheck(year, month, day);
			}else
			if(this.countryCode == 'GB-SCT') {
				holiday		= Calendar.CalcGB_SCT.holidayCheck(year, month, day);
			}else
			if(this.countryCode == 'GB-WLS') {
				holiday		= Calendar.CalcGB_WLS.holidayCheck(year, month, day);
			}else
			{	// 'JP'
				holiday		= Calendar.CalcJP.holidayCheck(year, month, day);
			}
			caption_holiday.push( holiday    ? holiday    : "　");
		}
		//行事 取得
		var	caption_seasonFest = [];
		if( this.seasonFest_flg ) {
			if(this.countryCode == 'US') {
				caption_seasonFest	= Calendar.CalcUS.seasonFestCheck(year, month, day);
			}else
			if(this.countryCode == 'EU') {
				caption_seasonFest	= Calendar.CalcEU.seasonFestCheck(year, month, day);
			}else
			if(this.countryCode == 'GB-ENG' || this.countryCode == 'GB') {
				caption_seasonFest	= Calendar.CalcGB_ENG.seasonFestCheck(year, month, day);
			}else
			if(this.countryCode == 'GB-NIR') {
				caption_seasonFest	= Calendar.CalcGB_NIR.seasonFestCheck(year, month, day);
			}else
			if(this.countryCode == 'GB-SCT') {
				caption_seasonFest	= Calendar.CalcGB_SCT.seasonFestCheck(year, month, day);
			}else
			if(this.countryCode == 'GB-WLS') {
				caption_seasonFest	= Calendar.CalcGB_WLS.seasonFestCheck(year, month, day);
			}else
			{	// 'JP'
				caption_seasonFest	= Calendar.CalcJP.seasonFestCheck(year, month, day);
			}
			if(!caption_seasonFest || caption_seasonFest.length == 0) {
				caption_seasonFest = [];
			}
		}

		if(holiday) {				//祝日
			top_element.setAttribute('class'
				, top_element.getAttribute('class')+" "+"calendar-Holy");
		}

		if( this.holiday_flg   ||
			this.seasonFest_flg ) {
			var	div = document.createElement('div');
			top_element.appendChild(div);
			div.setAttribute('class', "calendar-holiday");

			var	cnt=0;
			if(this.holiday_flg) {
				for(var	idx=0,len=caption_holiday.length;idx<len;idx++,cnt++ ) {
					if( cnt > 0 ) div.appendChild(document.createElement('br'));
					var	span = document.createElement('span');
					span.appendChild(document.createTextNode(caption_holiday[idx]));
					span.setAttribute('class', "holiday-name");
					div.appendChild(span);
				}
			}
			for(var	idx=0,len=caption_seasonFest.length;idx<len;idx++,cnt++ ) {
				if( cnt > 0 ) div.appendChild(document.createElement('br'));
				div.appendChild(document.createTextNode(caption_seasonFest[idx]));
			}
		}

		//-----------------
		//	□ イベント
		//-----------------
		var	caption_event = [];
		if(this.event_flg) {
			for(var itl=0;true;itl++) {//イベント日判定
				var	eventday = this.__eventCheck(year, month, day, itl);
				if(!eventday)	break;
				caption_event.push(eventday[2]);
				if( itl == 0 ) {
				//初回のみ
					var	div = document.createElement('div');
					top_element.appendChild(div);
					div.setAttribute( 'class', "calendar-event" );
				}
				if(eventday[3]) {
				// 関連URL がある場合、アンカーを作る
					var	anchor = document.createElement('a');
						div.appendChild(anchor);
						anchor.appendChild(document.createTextNode(eventday[2]));
						anchor.setAttribute('href', eventday[3]);
						anchor.setAttribute('target', '_blank');
				}else{
					div.appendChild(document.createTextNode(eventday[2]));
				}
			}
		}

		//----------
		//	吹出し
		//----------
		var	caption = caption_holiday.concat(caption_seasonFest.concat(caption_event));
		if(caption.length != 0)	{
			top_element.setAttribute('title'
				, top_element.getAttribute('title')+" "+caption.join(',').replace(/[　 \r]+/g,"").replace(/[,]+/g,",").replace(/(^[\t 　,]+|[\t 　,]+$)/g,""));
		}

		return top_element;
	},
	className: "Calendar.HtmlDay"
});

/* ======================================================================
	Calendar/HtmlMonth.js
   ====================================================================== */
Calendar.HtmlMonth = Calendar.Class({
	calendar_obj : null,

	initialize: function(eventday, option ) {
		this.calendar_obj = new Calendar.HtmlDay( eventday, option );
	},
	//-------------------------------------------------------------------------
	//
	//	名称	カレンダー(１ヶ月)table作成
	//	書式	calendar_table (西暦年) (月<1-12>) (Date型の今日)
	//	機能	西暦年,月から、その月のカレンダーを作成します。
	//
	//-------------------------------------------------------------------------
	month_table : function ( year, month, today ) {

		//	今日の年・月・日
		if( !today || today.constructor !== Date ) today = new Date();
		var today_year = today.getFullYear();
		var today_mon  = today.getMonth()+1;
		var today_day  = today.getDate();

		// 省略されている場合、today を使う
		if( ! year )	year  = today_year;
		if( ! month )	month = today_mon;

		var	table = document.createElement('table');
		table.setAttribute('class', "calendar-month");
		table.setAttribute('class', table.getAttribute('class')+" "+"calendar-matrix");

		//---------------------------
		// caption(月文字)の書き出し
		//---------------------------
		var	caption = document.createElement('caption');
			table.appendChild(caption);
		var	text = document.createTextNode( Calendar.Name.month( month, this.calendar_obj.countryCode, 1 ) );
			caption.appendChild(text);
//			var	th_style = "font-weight:normal;text-align:center;";
//			caption.setAttribute('style', th_style);

		//---------------------------
		// thead(曜日文字)の書き出し
		//---------------------------
		var	thead = document.createElement('thead');
			table.appendChild(thead);
		var	tr = document.createElement('tr');
			thead.appendChild(tr);

		for(var idx=0;idx<7;idx++) {
			var	th = document.createElement('th');
				tr.appendChild(th);
				th.appendChild(document.createTextNode( Calendar.Name.week( idx, this.calendar_obj.countryCode ) ));
			if(idx==0) {		//日曜日
				th.setAttribute('class', "calendar-week-Sun");
			}else if(idx==6) {	//土曜日
				th.setAttribute('class', "calendar-week-Sat");
			}
		}

		//---------------------------
		// tbody(日付)の書き出し
		//---------------------------
		var	tbody = document.createElement('tbody');
			table.appendChild(tbody);
		var	tr = document.createElement('tr');
			thead.appendChild(tr);

		//	１日の曜日を算出 年月日--->曜日値
		var wek=0;
		var	week = Calendar.Julian.weekday(year,month,1);
		var	fst = Calendar.Julian.caldat(Calendar.Julian.julianday(year,month,1)-week);
		//	１日の頭出し
		for(wek=0;wek<week;wek++ ) {
			if(wek==0) {
				tr = document.createElement('tr');
				tbody.appendChild(tr);
			}
			var	td = document.createElement('td');
				td.setAttribute('class', "calendar-month-out-day");
				td.appendChild(this.calendar_obj.day_table(fst.year, fst.month, fst.day+wek));
			tr.appendChild(td);

			if(	today_year == fst.year &&
				today_mon  == fst.month &&
				today_day  == fst.day+wek) {	//今日
				td.setAttribute('class', td.getAttribute('class')+" "+"calendar-month-today");
			}
		}
		//	カレンダーの１日からtableに出力
		var	day=1;						//１日
		var	day_end = Calendar.Julian.dayMonth(year,month);	//月の最終日
		for(var row=0;row<6 && day<=day_end;row++) {
		// 6週間分繰り返す
			for( wek=week;wek<7 && day<=day_end;wek++,day++ ) {
			// 7日分(1週間)繰り返す
				if(wek==0) {
					tr = document.createElement('tr');
					tbody.appendChild(tr);
				}
				var	td = document.createElement('td');
					td.appendChild(this.calendar_obj.day_table(year, month, day));
					td.setAttribute('class', "calendar-month-day");
				tr.appendChild(td);

				if(	today_year == year &&
					today_mon  == month &&
					today_day  == day) {	//今日
					td.setAttribute('class', td.getAttribute('class')+" "+"calendar-month-today");
				}
			}
			week = 0;
		}
		//	来月１日の頭出し
		var	lst = Calendar.Julian.caldat(Calendar.Julian.julianday(year,month,day_end)+1);
		for(var	day=0;wek<7;wek++,day++ ) {
			if( wek == 0 ) {
				tr = document.createElement('tr');
				tbody.appendChild(tr);
			}
			var	td = document.createElement('td');
				td.setAttribute('class', "calendar-month-out-day");
				td.appendChild(this.calendar_obj.day_table(lst.year, lst.month, lst.day+day));
			tr.appendChild(td);

			if(	today_year == lst.year &&
				today_mon  == lst.month &&
				today_day  == lst.day+day) {	//今日
				td.setAttribute('class', td.getAttribute('class')+" "+"calendar-month-today");
			}
		}
		return table;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	１行カレンダー(１ヶ月)table作成
	//	書式	calendar_table (西暦年) (月<1-12>) (Date型の今日)
	//	機能	西暦年,月から、その月のカレンダーを作成します。
	//
	//-------------------------------------------------------------------------
	month_row : function (year, month, today) {

		//	今日の年・月・日
		if( !today || today.constructor !== Date ) today = new Date();
		var today_year = today.getFullYear();
		var today_mon  = today.getMonth()+1;
		var today_day  = today.getDate();

		// 省略されている場合、today を使う
		if( ! year )	year  = today_year;
		if( ! month )	month = today_mon;

		var	table = document.createElement('table');
		table.setAttribute('class', "calendar-month");
		table.setAttribute('class', table.getAttribute('class')+" "+"calendar-row");

		var	tbody = document.createElement('tbody');
			table.appendChild(tbody);
		var	tr = document.createElement('tr');
			tbody.appendChild(tr);

		//---------------------------
		// tbody(月文字)の書き出し
		//---------------------------
		var	th = document.createElement('th');
			tr.appendChild(th);
			th.appendChild(document.createTextNode( Calendar.Name.month( month, this.calendar_obj.countryCode ) ));

		//---------------------------
		// tbody(日付)の書き出し
		//---------------------------
		//	１日の曜日を算出 年月日--->曜日値
		var	day_end = Calendar.Julian.dayMonth(year,month);	//月の最終日
		for(var day=1;day<=day_end;day++) {
		// １ヵ月分繰り返す
			var	td = document.createElement('td');
				tr.appendChild(td);
				td.appendChild(this.calendar_obj.day_table(year, month, day));
				td.setAttribute('class', "calendar-month-day");
				if(	today_year == year &&
					today_mon  == month &&
					today_day  == day) {	//今日
					td.setAttribute('class', td.getAttribute('class')+" "+"calendar-month-today");
				}

		}
		return table;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	１列カレンダー(１ヶ月)table作成
	//	書式	calendar_table (西暦年) (月<1-12>) (Date型の今日)
	//	機能	西暦年,月から、その月のカレンダーを作成します。
	//
	//-------------------------------------------------------------------------
	month_column : function (year, month, today) {

		//	今日の年・月・日
		if( !today || today.constructor !== Date ) today = new Date();
		var today_year = today.getFullYear();
		var today_mon  = today.getMonth()+1;
		var today_day  = today.getDate();

		// 省略されている場合、today を使う
		if( ! year )	year  = today_year;
		if( ! month )	month = today_mon;

		var	table = document.createElement('table');
		table.setAttribute('class', "calendar-month");
		table.setAttribute('class', table.getAttribute('class')+" "+"calendar-column");

		//---------------------------
		// caption(月文字)の書き出し
		//---------------------------
		var	caption = document.createElement('caption');
			table.appendChild(caption);
		var	text = document.createTextNode( Calendar.Name.month( month, this.calendar_obj.countryCode ) );
			caption.appendChild(text);

//		//---------------------------
//		// thead(月文字)の書き出し
//		//---------------------------
//		var	thead = document.createElement('thead');
//			table.appendChild(thead);
//
//		var	tr = document.createElement('tr');
//			thead.appendChild(tr);
//		var	th = document.createElement('th');
//			tr.appendChild(th);
//			th.appendChild(document.createTextNode( Calendar.Name.month( month, this.calendar_obj.countryCode ) ));

		//---------------------------
		// tbody(日付)の書き出し
		//---------------------------
		var	tbody = document.createElement('tbody');
			table.appendChild(tbody);

		//	１日の曜日を算出 年月日--->曜日値
		var	day_end = Calendar.Julian.dayMonth(year,month);	//月の最終日
		for(var day=1;day<=day_end;day++) {
		// １ヵ月分繰り返す
			var	tr = document.createElement('tr');
				tbody.appendChild(tr);

			var	th = document.createElement('th');
				tr.appendChild(th);
			var	week = Calendar.Julian.weekday(year,month,day);
				th.appendChild(document.createTextNode( Calendar.Name.week( week, this.calendar_obj.countryCode ) ));
			if(week==0) {		//日曜日
				th.setAttribute('class', "calendar-week-Sun");
			}else if(week==6) {	//土曜日
				th.setAttribute('class', "calendar-week-Sat");
			}

			var	td = document.createElement('td');
				tr.appendChild(td);
				td.appendChild(this.calendar_obj.day_table(year, month, day));
				td.setAttribute('class', "calendar-month-day");
				if(	today_year == year &&
					today_mon  == month &&
					today_day  == day) {	//今日
					tr.setAttribute('class', "calendar-month-today");
				}

		}
		return table;
	},
	className: "Calendar.HtmlMonth"
});

/* ======================================================================
	Calendar/year.js
   ====================================================================== */
Calendar.year = Calendar.Class({
	calendar_obj : null,
	debug_flg : true,				//ここはdebug

// 2019.08.24 mod start
//	initialize: function(eventday, number_flg, moon_flg, holiday_flg, solarTerm_flg, seasonFest_flg, event_flg, countryCode) {
	initialize: function(eventday, number_flg, moon_flg, holiday_flg, seasonFest_flg, event_flg, countryCode) {
// 2019.06.04 mod start
		this.calendar_obj = new Calendar.HtmlMonth(eventday, { number:number_flg, moonImage:moon_flg, holiday:holiday_flg, seasonFest:seasonFest_flg, event:event_flg, countryCode:countryCode });
//		this.calendar_obj = new Calendar.HtmlMonth(eventday, { number:number_flg, moonImage:moon_flg, holiday:holiday_flg, solarTerm:solarTerm_flg, seasonFest:seasonFest_flg, event:event_flg, countryCode:countryCode });
//		this.calendar_obj = new Calendar.month(eventday, number_flg, moon_flg, holiday_flg, solarTerm_flg, seasonFest_flg, event_flg);
// 2019.06.04 mod end
// 2019.08.24 mod end
	},
	debug : function(flg) {
		this.debug_flg = flg;
	},
	//-------------------------------------------------------------------------
	//
	//	名称	カレンダー(１ヶ年)table作成
	//	書式	calendar_table (西暦年) (Date型の今日)
	//	機能	西暦年から、その年のカレンダーを作成します。
	//
	//-------------------------------------------------------------------------
	year_table : function (year, month, day, today) {
//		var	mon_col_max = Math.floor(document.documentElement.clientWidth  / 390);
//		var	mon_row_max = Math.floor(document.documentElement.clientHeight / 280);
		var	mon_col_max = Math.floor(document.documentElement.clientWidth  / 600);
		var	mon_row_max = Math.floor(document.documentElement.clientHeight / 400);
		if(this.debug_flg) {		//↓ここはdebug
			mon_col_max = 1;
			mon_row_max = 1;
		}else{
			mon_col_max = 0;
			mon_row_max = 0;
			day_col_max = 1;
			day_row_max = 1;
		}							//↑ここはdebug
		var	mon_now     = Math.floor( (mon_col_max * mon_row_max) / 2 ) - ( (mon_col_max * mon_row_max + 1) % 2 );
		if( mon_now >= 0 ) {
			var	work = new Date(year, month-1, day);
				work.setMonth(work.getMonth()-mon_now);
		}

		var	day_col_max = Math.floor(document.documentElement.clientWidth  / 60);
		var	day_row_max = Math.floor(document.documentElement.clientHeight / 45);
		if(this.debug_flg) {		//↓ここはdebug
		}else{
			day_col_max = 1;
			day_row_max = 1;
		}							//↑ここはdebug
		var	day_now     = Math.floor( (day_col_max * day_row_max) / 2 ) - ( (day_col_max * day_row_max + 1) % 2 );
		if( mon_now < 0 && day_now >= 0 ) {
			var	work = new Date(year, month-1, day);	//★眠い～考えられない！　ここで、year, month に today.getDate() の日が31でも大丈夫か？２月ならoutだよ！
				work.setDate(work.getDate()-day_now);
		}
		if( day_now < 0 )	return null;

		var	table = document.createElement('table');
		var	tbody = document.createElement('tbody');
			table.appendChild(tbody);

		//---------------------------
		// header(年文字)の書き出し
		//---------------------------
		if( mon_now >= 0 && day_now >= 0 ) {
			var	tr = document.createElement('tr');
				tbody.appendChild(tr);
			var	td = document.createElement('td');
				tr.appendChild(td);
			var	text = document.createTextNode(String(work.getFullYear())+" 年");
				td.appendChild(text);
				if( mon_now >= 0 ) {
					td.setAttribute('colspan', mon_col_max);
				}
				if( mon_now < 0 && day_now >= 0 ) {
					td.setAttribute('colspan', day_col_max);
				}

				var	td_style = "text-align:center;";
				if( this.calendar_obj.calendar_obj.line_num > 0 ) {
					td_style += "font-weight:bold;font-size:200%;";
				}else{
					td_style += "font-weight:normal;";
				}
				td.setAttribute('style', td_style);
		}

		//---------------------------
		// (月カレンダー)の書き出し
		//---------------------------
		if( mon_now >= 0 ) {
			for(var row=0;row<mon_row_max;row++) {
				var	tr = document.createElement('tr');
					tbody.appendChild(tr);
					tr.setAttribute('style', "vertical-align:top;");
				for(var col=0;col<mon_col_max;col++) {
					var	td = document.createElement('td');
						tr.appendChild(td);
					var	calendar_elem = this.calendar_obj.month_table(work.getFullYear(), work.getMonth()+1, today);
						td.appendChild(calendar_elem);
						work.setMonth(work.getMonth()+1);
				}
			}
		}

		//---------------------------
		// (日カレンダー)の書き出し
		//---------------------------
		if( mon_now < 0 && day_now >= 0 ) {
//alert("mon_now="+mon_now+" day_now="+day_now+" day_col_max="+day_col_max+" day_row_max="+day_row_max);
			//---------------------------
			// header(月文字)の書き出し
			//---------------------------
			var	tr = document.createElement('tr');
				tbody.appendChild(tr);
			var	th = document.createElement('th');
				tr.appendChild(th);
				if( this.calendar_obj.calendar_obj.line_num > 0 ) {
			var	text = document.createTextNode(this.calendar_obj.month_name[month-1] + "　　" + Calendar.Calc.monthName_wa[month-1] + "　　" + Calendar.Calc.monthName_full[month-1]);
				}else{
			var	text = document.createTextNode(this.calendar_obj.month_name[month-1]);
				}
				th.appendChild(text);
				th.setAttribute('colspan', day_col_max);
				if( this.calendar_obj.calendar_obj.line_num > 0 ) {
					var	th_style = "font-weight:bold;font-size:200%;";
				}else{
					var	th_style = "font-weight:normal;";
				}
				th.setAttribute('style', th_style);

			//---------------------------
			// header(曜日文字)の書き出し
			// ７の倍数のときのみ
			//---------------------------
			if( day_col_max == 1 || day_col_max%7 == 0 ) {
			var	tr = document.createElement('tr');
				tbody.appendChild(tr);

				for(var wk=work.getDay(),col=0;col<day_col_max;wk++,col++) {
				var	th = document.createElement('th');
					tr.appendChild(th);
					th.appendChild(document.createTextNode(this.calendar_obj.week_name[wk]));

					th.setAttribute('class', "days_th");
				var	th_style="font-weight:normal;";
					if( this.calendar_obj.calendar_obj.line_num > 0 ) {
						th_style +="border:1px solid #000000;";
					}else{
						th_style += "border-bottom:dotted 1px #000;";
					}
					if(wk%7==0) {			//日曜日
						th_style += "color: #F00;";
					} else if(wk%7==6) {		//土曜日
						th_style += "color: #09F;";
					}
					th.setAttribute('style', th_style);
				}
			}

			//	今日の年・月・日
			var today_year = today.getFullYear();
			var today_mon  = today.getMonth()+1;
			var today_day  = today.getDate();

			for(var row=0;row<day_row_max;row++) {
				var	tr = document.createElement('tr');
					tbody.appendChild(tr);
					tr.setAttribute('style', "vertical-align:top;");
				for(var col=0;col<day_col_max;col++) {
					var	td = document.createElement('td');
						tr.appendChild(td);
					var	calendar_elem = this.calendar_obj.calendar_obj.day_table(work.getFullYear(), work.getMonth()+1, work.getDate());
						td.appendChild(calendar_elem);

					td.setAttribute('class', "days_td");
					if(	today_year == work.getFullYear() &&
						today_mon  == work.getMonth()+1 &&
						today_day  == work.getDate()) {	//今日
						td.setAttribute('id', "today_td");
					}
					work.setDate(work.getDate()+1);
				}
			}
		}

		return table;
	}
});

