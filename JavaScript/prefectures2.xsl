<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
<xsl:output method="html" encoding="utf-8"/>
<xsl:template match="/prefectures">
<xsl:call-template name="body"/>
</xsl:template>

<xsl:template name="body">
	<TABLE border='1' cellspacing='0' cellpadding='0'>
	<THEAD><TR style='text-align:center;vertical-align:baseline;font-weight:bold;font-size:90%;background-color:#99cc00;'><TH>県名</TH></TR></THEAD>

	<xsl:apply-templates select="prefecture"/>

	</TABLE>
</xsl:template>

<xsl:template match="prefecture">
	<TR style='text-align:center;vertical-align:baseline;'><TD>

	<xsl:value-of select="name"/>

	</TD></TR>
</xsl:template>

</xsl:stylesheet>
