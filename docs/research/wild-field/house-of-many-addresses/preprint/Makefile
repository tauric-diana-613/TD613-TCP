.PHONY: pdf sync-alias check-sync verify clean

MAIN := TD613_THOMA_ACTIVE_ZETA_BO_ARXIV_PREPRINT
LEGACY_ALIAS := TD613_THOMA_NC1_NC3_ZETA_BO_PREPRINT

pdf: sync-alias
	pdflatex -interaction=nonstopmode -halt-on-error $(MAIN).tex
	bibtex $(MAIN)
	pdflatex -interaction=nonstopmode -halt-on-error $(MAIN).tex
	pdflatex -interaction=nonstopmode -halt-on-error $(MAIN).tex

sync-alias:
	cp $(MAIN).tex $(LEGACY_ALIAS).tex

check-sync:
	cmp -s $(MAIN).tex $(LEGACY_ALIAS).tex

verify: check-sync
	node --test ../../../../../tests/recon-salon-v41-novel-cryptanalytic.test.mjs
	node --test ../../../../../tests/recon-salon-v41-nc4-nc6-and-rpb1-35.test.mjs
	node --test ../../../../../tests/recon-salon-v41-active-zeta-bo-nc10-nc14.test.mjs
	node --test ../../../../../tests/recon-salon-v41-bot-first-alert-and-eip7702-bundle.test.mjs
	node --test ../../../../../tests/td613-zeta-bo-universal-theorem.test.mjs
	node --test ../../../../../tests/dollhouse-zeta-bo-predator.test.mjs
	node --test ../../../../../tests/pedagogue-zeta-bo-guard.test.mjs
	@if [ -f ../../../../../tests/thoma-pectra-evm-execution.test.mjs ]; then \
		node --test ../../../../../tests/thoma-pectra-evm-execution.test.mjs; \
	fi
	python3 -B ../../../../../scripts/verify-zeta-bo-theorem-sympy.py
	@if command -v lake >/dev/null 2>&1; then \
		(cd ../../../zeta-fadt && lake build); \
	else \
		echo "NOTE: local lake binary absent; verify Lean 4.14 via CI workflow_dispatch mode=lean4-zeta-bo"; \
	fi

clean:
	rm -f $(MAIN).aux $(MAIN).bbl $(MAIN).blg $(MAIN).log $(MAIN).out $(MAIN).toc $(LEGACY_ALIAS).aux $(LEGACY_ALIAS).bbl $(LEGACY_ALIAS).blg $(LEGACY_ALIAS).log $(LEGACY_ALIAS).out
