package com.example.workflow.Controller;

import com.example.workflow.Entity.Contact;
import com.example.workflow.Entity.Document_parametre;
import com.example.workflow.Service.ContactService;
import com.example.workflow.Service.DocparamService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;

@RestController
@AllArgsConstructor
@Slf4j
@RequestMapping("api/docparam")
public class DocparamController {
    @Autowired
    private DocparamService docparamService;

    @PostMapping("/creerdocparam/{userId}")
    public Document_parametre creerdocparam(@PathVariable("userId") Long userId, @RequestBody Document_parametre documentParametre) {
        System.out.println("Reçu du front : " + documentParametre);
        return docparamService.creerdocparam(userId, documentParametre);
    }


    @GetMapping("/all")
    public ResponseEntity<List<Document_parametre>> getAllDocparams() {
        try {
            List<Document_parametre> documentParametres = docparamService.retrieveAllDocParams();
            return new ResponseEntity<>(documentParametres, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération des documents paramétrés", e);
            return new ResponseEntity<>(Collections.emptyList(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    @GetMapping("getDocParamById/{docparamId}")
    public ResponseEntity<Document_parametre> getDocumentById(@PathVariable("docparamId") Long docparamId) {
        try {
            Document_parametre documentParametre = docparamService.retrieveDocParam(docparamId);
            return new ResponseEntity<>(documentParametre, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération du document avec l'ID " + docparamId, e);
            return new ResponseEntity<>(null, HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/updateDocParam/{docparamId}")
    public Document_parametre updateDocParam(@PathVariable("docparamId") long docparamId, @RequestBody Document_parametre documentParametre,@RequestParam("userId") Long userId) {
        return docparamService.updateDocParam(docparamId,documentParametre, userId);
    }

    @DeleteMapping("/softDelete/{docparamId}")
    public ResponseEntity<Void> softDeleteDocParam(
            @PathVariable("docparamId") Long docparamId,
            @RequestParam("userId") Long userId) {

        try {
            docparamService.softDeleteDocParam(docparamId, userId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT); // 204
        } catch (Exception e) {
            log.error("Erreur lors de la suppression logique du document avec l'ID " + docparamId, e);
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }



}
