.PHONY: pdf clean verify

TEX := TD613_THOMA_NC1_NC3_ZETA_BO_PREPRINT

pdf:
	pdflatex -interaction=nonstopmode $(TEX).tex
	bibtex $(TEX)
	pdflatex -interaction=nonstopmode $(TEX).tex
	pdflatex -interaction=nonstopmode $(TEX).tex

verify:
	node --test ../../../../../tests/recon-salon-v41-novel-cryptanalytic.test.mjs
	node --test ../../../../../tests/td613-zeta-bo-universal-theorem.test.mjs
	python3 -B ../../../../../scripts/verify-zeta-bo-theorem-sympy.py

clean:
	rm -f $(TEX).aux $(TEX).bbl $(TEX).blg $(TEX).log $(TEX).out $(TEX).pdf
