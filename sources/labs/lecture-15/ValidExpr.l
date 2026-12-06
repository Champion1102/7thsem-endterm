
%{
int t;
%}

letter [A-Z_a-z]
operator [+\-*/%^] 
digit [0-9]
id {letter}({letter}|{digit})*
opn (({digit}|{id}){operator}({digit}|{id}))({operator}({digit}|{id}))*

%option noyywrap

%%
{opn} {printf("valid");} 
.* {printf("invalid");}

%%
int main()
{
 	printf("\n Enter an arithmetic expression \n");
	yylex();
	return 0;
}
