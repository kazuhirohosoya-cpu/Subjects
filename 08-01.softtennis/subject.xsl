<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<?xml-stylesheet type="text/xml"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
     xmlns:itms="http://phobos.apple.com/rss/1.0/modules/itms/">

<xsl:param name="key_strings"/>

<!-- ==========================================================================
	template : main
=========================================================================== -->
<xsl:template match="/">
	<table id="main-table">
		<tr>
			<table id="title-table"><tbody>
				<tr>
					<td id="title-td1"></td>
					<td id="title-td2">
					<xsl:choose>
						<xsl:when test="/rss/channel/theme-color">
							<xsl:attribute name="theme-color"><xsl:value-of select="/rss/channel/theme-color"/></xsl:attribute>
						</xsl:when>
						<xsl:otherwise>
							<xsl:attribute name="theme-color">default</xsl:attribute>
						</xsl:otherwise>
					</xsl:choose>
					<xsl:value-of select="/rss/channel/title"/></td>
				</tr>
			</tbody></table>
		</tr>
<!--	<xsl:apply-templates select="/rss/channel/group[position()=last()]"/>	-->
		<xsl:apply-templates select="/rss/channel/group"/>
	</table>
</xsl:template>

<!-- ==========================================================================
	template : group処理
=========================================================================== -->
<xsl:template match="group">
	<tr>
		<table id="group-title-table">
		<xsl:choose>
			<xsl:when test="../theme-color">
				<xsl:attribute name="theme-color"><xsl:value-of select="../theme-color"/></xsl:attribute>
			</xsl:when>
			<xsl:otherwise>
				<xsl:attribute name="theme-color">default</xsl:attribute>
			</xsl:otherwise>
		</xsl:choose>
		<tbody>
			<tr>
				<td id="group-title-td"><xsl:value-of select="title"/></td>
			</tr>
		</tbody></table>
	</tr>
	<tr>
			<xsl:for-each select="item">
				<xsl:call-template name="item_put"/>
			</xsl:for-each>
		<br/>
	</tr>
</xsl:template>




<!-- ==========================================================================
	template : 出力
=========================================================================== -->
<xsl:template name="item_put">
	　
	<span id="item-data-01">
	<xsl:choose>
		<xsl:when test="imgUrl-----無効化">
			<xsl:choose>
				<xsl:when test="contains(imgUrl, 'http')">
					<img>
						<xsl:attribute name="src"><xsl:value-of select="imgUrl"/></xsl:attribute>
						<xsl:attribute name="alt"></xsl:attribute>
					</img>
				</xsl:when>
				<xsl:otherwise>
					<xsl:value-of select="imgUrl"/>
				</xsl:otherwise>
			</xsl:choose>
		</xsl:when>
		<xsl:otherwise>
			<a target='_blank'><xsl:attribute name="href"><xsl:value-of select="link"/></xsl:attribute>
			<img src='favicon.png'/>
			</a>
		</xsl:otherwise>
	</xsl:choose>
	</span>
	　
	<span id="item-data-02"><a target='_blank'><xsl:attribute name="href"><xsl:value-of select="link"/></xsl:attribute><xsl:value-of select="title"/></a></span>
	　
	<span id="item-data-03"><xsl:value-of select="description"/></span>
	<br/>
</xsl:template>


</xsl:stylesheet>
