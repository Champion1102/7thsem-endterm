%{
#include<string.h>
#include<ctype.h>
#include "y.tab.h"
extern int yylval;
%}

digit [0-9]

%%
{digit}	{yylval= atoi(yytext); 
	return (DIGIT);}

.|\n  {yylval=yytext[0];
	return yytext[0];}

%%


int yywrap()
{
	return 1;
}

