%{
#include<stdio.h>
#include<stdlib.h>

int yylex();
void yyerror(const char *s); 
%}

%token DIGIT
%%
lines: lines line
	| /* empty */
	;
line : expr '\n' { printf("%d\n", $1); } 
	| '\n'			  /* Handles empty Enter key press */
	| error '\n' { yyerrok; } /*Catches the error, resets the parser at the newline */
	;
expr : expr '+' term { $$ = $1 + $3; }
	| term 
	;
term : term '*' factor { $$ = $1 * $3; }
	| factor
	;
factor : '(' expr ')' { $$ = $2; }
	| DIGIT { $$ = $1; }	/*{$$ = $1;} is default Yacc action if no action block defined*/
	;

%%

void yyerror(const char *s)
{
 printf("Incorrect Expression\n");
 //exit(0);
}

int main()
{
printf("Enter mathematical expressions (e.g., 2+5 or 3*3):\n");
yyparse();
return 0;
}

/*
compile and run  (lex n yacc together)

flex expr1.l
bison -dy expr1.y
gcc lex.yy.c y.tab.c -o output
./output  
*/
