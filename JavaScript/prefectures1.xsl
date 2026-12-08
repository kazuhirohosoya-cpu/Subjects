<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
<xsl:output method="html" encoding="utf-8"/>

<!-- パラメータ：検索キー -->
<xsl:param name="search_key"/>

<xsl:template match="/prefectures">
	<TABLE border='1' cellspacing='0' cellpadding='0'>
	<THEAD><TR style='text-align:center;vertical-align:baseline;font-weight:bold;font-size:90%;background-color:#99cc00;'><TH>県名</TH><TH>県庁所在地</TH><TH>km2</TH><TH>人口</TH></TR></THEAD>

	<xsl:apply-templates select="prefecture[contains(.,$search_key)]">
		<!-- ソート：人口 (降順 数値) -->
		<xsl:sort order="descending" data-type="number" select="population"/>
	</xsl:apply-templates>

	</TABLE>
</xsl:template>

<xsl:template match="prefecture">
	<TR style='text-align:center;vertical-align:baseline;'>

	<TD>							<xsl:value-of select="name"/>									</TD>
	<TD>							<xsl:value-of select="capital"/>								</TD>
	<TD style='text-align:right;'>	<xsl:value-of select="format-number(population, '###,###')"/>	</TD>
	<TD style='text-align:right;'>	<xsl:value-of select="format-number(area      , '###,###')"/>	</TD>

	</TR>
</xsl:template>
</xsl:stylesheet>
