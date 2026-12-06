%{
//finds the longest word in the input.

 #include<string.h>
 int longest=0;
 char longword[50];
%}
%option noyywrap
%%
[a-zA-Z]+ {if(yyleng>longest)
          {
            longest=yyleng;
            strcpy(longword,yytext);
          }
          }
.|\n ;
%%
int main()
{
printf("enter string \n");
yylex();
printf("longest word is :%s \n",longword);
return 0;
}
